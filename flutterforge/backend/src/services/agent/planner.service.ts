import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ModelRouterService } from "../ai/modelRouter.service";
import { PromptService } from "../ai/prompt.service";
import { AIResponseParser, type ParsedPlan } from "../ai/responseParser.service";
import { fileService } from "../files/file.service";
import { projectRoot } from "./tools/_base";

export type PlanAction =
  | "read"
  | "write"
  | "edit"
  | "delete"
  | "mkdir"
  | "search"
  | "tree"
  | "flutter_create"
  | "pub_get"
  | "analyze"
  | "test"
  | "build"
  | "run"
  | "devices"
  | "build_errors";

export interface PlanStep {
  id: string;
  action: PlanAction;
  tool: string;
  description: string;
  input: Record<string, unknown>;
  dependsOn: string[];
  critical: boolean;
}

export interface AgentPlan {
  goal: string;
  steps: PlanStep[];
}

const TOOL_MAP: Record<PlanAction, string> = {
  read: "readFile",
  write: "writeFile",
  edit: "editFile",
  delete: "deleteFile",
  mkdir: "createDirectory",
  search: "searchFiles",
  tree: "getProjectTree",
  flutter_create: "flutterCreate",
  pub_get: "flutterPubGet",
  analyze: "flutterAnalyze",
  test: "flutterTest",
  build: "flutterBuild",
  run: "flutterRun",
  devices: "flutterDevices",
  build_errors: "getBuildErrors",
};

export class Planner {
  private readonly promptService = new PromptService();
  private readonly responseParser = new AIResponseParser();

  async createPlan(input: {
    projectId: string;
    prompt: string;
    context?: Record<string, unknown>;
  }): Promise<AgentPlan> {
    if (process.env.LLM_API_KEY || process.env.OPENROUTER_API_KEY) {
      return this.createAiPlan(input);
    }

    const prompt = input.prompt.toLowerCase();
    const steps: PlanStep[] = [];

    const add = (
      action: PlanAction,
      description: string,
      toolInput: Record<string, unknown> = {},
      critical = true,
      dependsOn: string[] = [],
    ) => {
      const id = randomUUID();

      steps.push({
        id,
        action,
        tool: TOOL_MAP[action],
        description,
        input: toolInput,
        dependsOn,
        critical,
      });

      return id;
    };

    const tree = add(
      "tree",
      "Inspect the current Flutter project structure",
      { projectId: input.projectId },
    );

    const projectHasPubspec = await fileService.exists(
      projectRoot(input.projectId),
      "pubspec.yaml",
    );

    if (prompt.includes("create") || prompt.includes("build") || prompt.includes("generate")) {
      add(
        "search",
        "Inspect existing application files before modifying them",
        {
          projectId: input.projectId,
          query: "lib pubspec.yaml",
        },
        false,
        [tree],
      );
    }

    const read = add(
      "read",
      "Read the relevant existing project files",
      {
        projectId: input.projectId,
        path: "pubspec.yaml",
      },
      false,
      [tree],
    );

    let create: string | undefined;

    const isComplexApp = this.isComplexAppRequest(input.prompt);

    const shouldCreateProject =
      (prompt.includes("flutter") &&
        (prompt.includes("new project") ||
          prompt.includes("create project") ||
          prompt.includes("create a new") ||
          prompt.includes("create a "))) ||
      isComplexApp;

    if (shouldCreateProject && !projectHasPubspec) {
      create = add(
        "flutter_create",
        "Create the Flutter project with standard boilerplate",
        {
          projectId: input.projectId,
        },
        true,
        [tree],
      );
    }

    let dependencyStep: string | undefined;

    if (
      prompt.includes("dependency") ||
      prompt.includes("package") ||
      prompt.includes("plugin") ||
      create !== undefined
    ) {
      dependencyStep = add(
        "pub_get",
        "Resolve Flutter dependencies",
        { projectId: input.projectId },
        true,
        create ? [create] : [read],
      );
    }

    const analyze = add(
      "analyze",
      "Analyze the generated Flutter project",
      { projectId: input.projectId },
      false,
      dependencyStep ? [dependencyStep] : create ? [create] : [read],
    );

    if (prompt.includes("test")) {
      add(
        "test",
        "Run Flutter tests",
        { projectId: input.projectId },
        true,
      );
    }

    if (prompt.includes("build") || prompt.includes("production")) {
      add(
        "build",
        "Build the Flutter application",
        {
          projectId: input.projectId,
          target: "web",
        },
        true,
      );
    }

    if (create && !prompt.includes("build") && !prompt.includes("production")) {
      add(
        "build",
        "Build the Flutter web preview",
        {
          projectId: input.projectId,
          target: "web",
        },
        false,
        [analyze],
      );
    }

    return {
      goal: input.prompt,
      steps,
    };
  }

  private async loadProjectFiles(
    projectId: string,
  ): Promise<Array<{ path: string; content: string }>> {
    const root = projectRoot(projectId);
    const files: Array<{ path: string; content: string }> = [];
    const ignored = new Set([
      ".git",
      ".dart_tool",
      "build",
      ".idea",
      ".vscode",
      "ios",
      "android",
      "macos",
      "windows",
      "linux",
      "web",
    ]);

    try {
      const exists = await fileService.exists(root, "pubspec.yaml");
      if (!exists) return [];

      const walk = async (current: string) => {
        const entries = await fs.readdir(current, { withFileTypes: true });
        for (const entry of entries) {
          if (ignored.has(entry.name)) continue;
          const full = path.join(current, entry.name);
          const relative = path.relative(root, full);
          if (entry.isDirectory()) {
            await walk(full);
          } else if (
            entry.isFile() &&
            (entry.name.endsWith(".dart") ||
              entry.name === "pubspec.yaml" ||
              entry.name.endsWith(".yaml") ||
              entry.name.endsWith(".json"))
          ) {
            try {
              const content = await fileService.read(root, relative);
              files.push({ path: relative, content });
            } catch {
              // Ignore unreadable or large files
            }
          }
        }
      };

      await walk(root);
    } catch {
      // Return whatever we have if error occurs
    }

    return files;
  }

  private async createAiPlan(input: {
    projectId: string;
    prompt: string;
    context?: Record<string, unknown>;
  }): Promise<AgentPlan> {
    const router = new ModelRouterService();
    const root = projectRoot(input.projectId);
    const projectHasPubspec = await fileService.exists(root, "pubspec.yaml");
    const isNewProject =
      !projectHasPubspec || this.isNewProjectRequest(input.prompt);

    // 1. Ingest existing project context
    const existingFiles = await this.loadProjectFiles(input.projectId);

    // 2. Plan directory layout and architecture
    const planningPrompt = this.promptService.buildPlanningPrompt(
      input.prompt,
      {
        projectName: input.projectId,
        files: existingFiles,
        isNewProject,
      },
    );
    const response = await router.generate({
      role: "planning",
      messages: [
        { role: "system", content: planningPrompt.system },
        { role: "user", content: planningPrompt.user },
      ],
      maxTokens: 16_384,
    });
    const parsedPlan = this.responseParser.parsePlan(response.content);

    // 3. Generate complete code conforming to the planned directory structure
    const codePrompt = this.promptService.buildCodeGenerationPrompt(
      input.prompt,
      {
        projectName: input.projectId,
        files: existingFiles,
        architecture: parsedPlan.architecture,
        dependencies: parsedPlan.dependencies,
        isNewProject,
      },
    );
    const codeResponse = await router.generate({
      role: "generation",
      messages: [
        { role: "system", content: codePrompt.system },
        { role: "user", content: codePrompt.user },
      ],
      maxTokens: 32_768,
    });
    const generated = this.responseParser.parseGeneration(codeResponse.content);

    // 4. Construct execution steps DAG
    const steps: PlanStep[] = [];
    const addStep = (
      action: PlanAction,
      description: string,
      toolInput: Record<string, unknown>,
      critical: boolean,
      dependsOn: string[] = [],
    ) => {
      const id = randomUUID();
      steps.push({
        id,
        action,
        tool: TOOL_MAP[action],
        description,
        input: toolInput,
        dependsOn,
        critical,
      });
      return id;
    };

    const tree = addStep(
      "tree",
      "Inspect the current Flutter project structure",
      { projectId: input.projectId },
      true,
    );
    let previous = tree;

    // Step A: Scaffold standard Flutter boilerplate if new project
    if (isNewProject && !projectHasPubspec) {
      previous = addStep(
        "flutter_create",
        "Create the Flutter project with standard SDK boilerplate",
        { projectId: input.projectId },
        true,
        [tree],
      );
    }

    // Step B: Write planned architecture files per planned directory
    for (const file of generated.files) {
      previous = addStep(
        "write",
        `${file.operation} ${file.path}`,
        {
          projectId: input.projectId,
          path: file.path,
          content: file.content ?? "",
        },
        true,
        [previous],
      );
    }

    // Step C: Resolve dependencies in pubspec.yaml
    const pubGet = addStep(
      "pub_get",
      "Resolve Flutter dependencies",
      { projectId: input.projectId },
      true,
      [previous],
    );

    // Step D: Analyze generated code (advisory — findings must not block delivery)
    const analyze = addStep(
      "analyze",
      "Analyze the generated Flutter project",
      { projectId: input.projectId },
      false,
      [pubGet],
    );

    // Step E: Build web preview for live rendering
    addStep(
      "build",
      "Build the Flutter web preview",
      { projectId: input.projectId, target: "web" },
      false,
      [analyze],
    );

    return {
      goal: input.prompt,
      steps,
    };
  }

  async createRepairPlan(input: {
    projectId: string;
    errors: string[];
    originalPrompt?: string;
  }): Promise<AgentPlan> {
    const router = new ModelRouterService();
    const existingFiles = await this.loadProjectFiles(input.projectId);

    const repairPrompt = this.promptService.buildRepairPrompt(
      input.errors,
      {
        projectName: input.projectId,
        files: existingFiles,
        errors: input.errors,
      },
    );

    const response = await router.generate({
      role: "repair",
      messages: [
        { role: "system", content: repairPrompt.system },
        { role: "user", content: repairPrompt.user },
      ],
      maxTokens: 16_384,
    });

    const parsedRepair = this.responseParser.parseRepair(response.content);

    const steps: PlanStep[] = [];
    let previous: string | undefined;

    for (const file of parsedRepair.files) {
      const stepId = randomUUID();
      steps.push({
        id: stepId,
        action: "write",
        tool: TOOL_MAP.write,
        description: `Repair ${file.path}`,
        input: {
          projectId: input.projectId,
          path: file.path,
          content: file.content ?? "",
        },
        dependsOn: previous ? [previous] : [],
        critical: true,
      });
      previous = stepId;
    }

    const pubGet = randomUUID();
    steps.push({
      id: pubGet,
      action: "pub_get",
      tool: TOOL_MAP.pub_get,
      description: "Resolve Flutter dependencies",
      input: { projectId: input.projectId },
      dependsOn: previous ? [previous] : [],
      critical: true,
    });

    const analyze = randomUUID();
    steps.push({
      id: analyze,
      action: "analyze",
      tool: TOOL_MAP.analyze,
      description: "Analyze repaired Flutter project",
      input: { projectId: input.projectId },
      dependsOn: [pubGet],
      critical: true,
    });

    return {
      goal: `Repair errors: ${parsedRepair.diagnosis}`,
      steps,
    };
  }

  private isNewProjectRequest(prompt: string): boolean {
    const normalized = prompt.toLowerCase();
    return (
      normalized.includes("flutter") &&
      (normalized.includes("new project") ||
        normalized.includes("create project") ||
        normalized.includes("create a new") ||
        normalized.includes("create a "))
    );
  }

  private isComplexAppRequest(prompt: string): boolean {
    const normalized = prompt.toLowerCase();
    const complexKeywords = [
      // App Scope & Architecture
      "complete app",
      "full app",
      "entire app",
      "production ready",
      "full stack",
      "clean architecture",
      "feature-first",
      "domain-driven",
      "mvvm",
      "mvc",
      "repository pattern",

      // State Management & Navigation
      "riverpod",
      "flutter_riverpod",
      "bloc",
      "flutter_bloc",
      "cubit",
      "provider",
      "getx",
      "mobx",
      "redux",
      "get_it",
      "go_router",
      "autoroute",
      "beamer",
      "state management",
      "navigation",
      "routing",
      "deep link",

      // Navigation & Layout Components
      "multi-screen",
      "multiple screens",
      "bottom navigation",
      "bottom nav",
      "app bar",
      "drawer",
      "tabbar",
      "tabs",
      "viewpager",
      "split view",
      "responsive",

      // Storage & Persistence
      "local storage",
      "storage",
      "database",
      "sqlite",
      "sqflite",
      "hive",
      "isar",
      "shared_preferences",
      "preferences",
      "offline",
      "persistence",
      "cache",

      // Authentication & Security
      "authentication",
      "auth",
      "login",
      "signup",
      "sign in",
      "sign up",
      "sign-in",
      "sign-up",
      "register",
      "registration",
      "oauth",
      "jwt",
      "token",
      "session",
      "profile",
      "user account",
      "password reset",
      "biometric",

      // Networking & API
      "api",
      "rest api",
      "graphql",
      "http",
      "dio",
      "websocket",
      "realtime",
      "real-time",
      "sync",
      "firebase",
      "supabase",

      // E-Commerce & Retail
      "e-commerce",
      "ecommerce",
      "shopping",
      "marketplace",
      "store",
      "cart",
      "checkout",
      "payment",
      "stripe",
      "catalog",
      "product",
      "order",
      "inventory",

      // Productivity & Task Management
      "task management",
      "tasks",
      "todo",
      "to-do",
      "productivity",
      "calendar",
      "scheduler",
      "schedule",
      "kanban",
      "notes",
      "note-taking",
      "journal",
      "document",
      "reminder",

      // Social & Communication
      "social",
      "social media",
      "chat",
      "messaging",
      "inbox",
      "feed",
      "timeline",
      "community",
      "forum",
      "comments",
      "likes",
      "followers",
      "notifications",

      // Finance & Fintech
      "fintech",
      "finance",
      "banking",
      "wallet",
      "crypto",
      "budget",
      "expense",
      "expense tracker",
      "money",
      "transaction",
      "invoice",
      "accounting",

      // Health, Fitness & Lifestyle
      "fitness",
      "workout",
      "gym",
      "health",
      "diet",
      "nutrition",
      "medical",
      "habit",
      "habit tracker",
      "wellness",
      "meditation",

      // Analytics, Admin & Dashboards
      "dashboard",
      "analytics",
      "admin",
      "crm",
      "metrics",
      "charts",
      "graphs",
      "reporting",
      "fl_chart",

      // Media, Entertainment & Content
      "media",
      "music",
      "audio player",
      "podcast",
      "video",
      "streaming",
      "gallery",
      "photo",
      "camera",
      "news",
      "blog",
      "reader",
      "feed reader",

      // Booking, Travel & Services
      "booking",
      "reservation",
      "travel",
      "hotel",
      "flights",
      "food delivery",
      "restaurant",
      "recipe",
      "menu",
      "real estate",
      "property",

      // Education & Learning
      "education",
      "learning",
      "quiz",
      "course",
      "lms",
      "flashcards",
      "study",

      // UI/UX & Interactions
      "dark mode",
      "theme",
      "theming",
      "material 3",
      "material3",
      "animations",
      "animated",
      "flutter_animate",
      "shimmer",
      "lottie",
      "search",
      "filter",
      "sorting",
      "pagination",
      "infinite scroll",
      "drag and drop",
    ];
    return complexKeywords.some((keyword) => normalized.includes(keyword));
  }

  private toPlanStep(
    step: ParsedPlan["steps"][number],
    projectId: string,
  ): PlanStep {
    const action = this.normalizeAction(step.action);

    return {
      id: step.id || randomUUID(),
      action,
      tool: TOOL_MAP[action],
      description: step.description,
      input: {
        projectId,
        ...step.input,
      },
      dependsOn: step.dependsOn,
      critical: step.critical,
    };
  }

  private normalizeAction(action: string): PlanAction {
    const normalized =
      action === "create"
        ? "write"
        : action === "modify"
          ? "edit"
          : action;

    if (!(normalized in TOOL_MAP)) {
      throw new Error(`AI returned unsupported plan action: ${action}`);
    }

    return normalized as PlanAction;
  }
}
