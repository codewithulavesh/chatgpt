import "dotenv/config";
import { PromptService } from "./src/services/ai/prompt.service";
import { Planner } from "./src/services/agent/planner.service";
import { AIResponseParser } from "./src/services/ai/responseParser.service";

async function runTestSuite() {
  console.log("========================================");
  console.log("🧪 RUNNING FLUTTERFORGE AGENT & AI TEST SUITE");
  console.log("========================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, name: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${name}`);
      failed++;
    }
  }

  // ----------------------------------------------------
  // TEST 1: PromptService & Modes
  // ----------------------------------------------------
  console.log("--- 1. Testing PromptService Multi-Mode System ---");
  const promptService = new PromptService();

  // Test Smart Routing
  const agentPrompt = promptService.buildPrompt("Create a gym fitness tracking app with workouts and calorie count");
  assert(agentPrompt.system.includes("AGENT mode"), "Smart router picks AGENT mode for build requests");

  const planningPrompt = promptService.buildPrompt("Plan the clean architecture for an e-commerce app");
  assert(planningPrompt.system.includes("PLANNING mode"), "Smart router picks PLANNING mode for plan requests");

  const chatPrompt = promptService.buildPrompt("Explain how GoRouter navigation works in Flutter");
  assert(chatPrompt.system.includes("CHAT mode"), "Smart router picks CHAT mode for explanatory requests");

  const repairPrompt = promptService.buildPrompt("Fix errors", {
    errors: ["Error: Undefined class 'RiverpodProvider' in lib/main.dart:12"],
  });
  assert(repairPrompt.system.includes("REPAIR mode"), "Smart router picks REPAIR mode when errors are present");

  const visualPrompt = promptService.buildVisualEditPrompt("Change button color to vibrant purple", {
    selectedElement: {
      widgetType: "ElevatedButton",
      properties: { backgroundColor: "#FF0000" },
      path: "lib/features/home/presentation/screens/home_screen.dart",
      line: 45,
    },
    files: [{
      path: "lib/features/home/presentation/screens/home_screen.dart",
      content: "ElevatedButton(onPressed: () {}, child: Text('Submit'))",
    }],
  });
  assert(visualPrompt.system.includes("VISUAL EDITS mode"), "Visual Edit prompt handles selected element and targets line");

  // ----------------------------------------------------
  // TEST 2: Planning & Code Generation Prompt Structure
  // ----------------------------------------------------
  console.log("\n--- 2. Testing Directory Planning Prompts ---");
  const planGenPrompt = promptService.buildPlanningPrompt("Create an e-commerce app with product listings and checkout", {
    projectName: "ecommerce_app",
    files: [],
    isNewProject: true,
  });
  assert(planGenPrompt.system.includes("directoryStructure"), "Planning system prompt includes directoryStructure schema");
  assert(planGenPrompt.user.includes("PLANNING - PROJECT ARCHITECTURE & LIB DIRECTORY LAYOUT"), "Planning user prompt specifies lib/ directory layout");

  const codeGenPrompt = promptService.buildCodeGenerationPrompt("Create an e-commerce app", {
    projectName: "ecommerce_app",
    architecture: "Clean Architecture: lib/core and lib/features/product",
    dependencies: ["flutter_riverpod", "go_router", "flutter_animate"],
    isNewProject: true,
  });
  assert(codeGenPrompt.user.includes("Planned Architecture & Directory Layout"), "Code generation prompt includes planned directory layout");
  assert(codeGenPrompt.system.includes("flutter_riverpod"), "Code generation system prompt specifies standard package strategy");

  // ----------------------------------------------------
  // TEST 3: Planner & Keyword Matching
  // ----------------------------------------------------
  console.log("\n--- 3. Testing Planner & Complex Keyword Engine ---");
  const planner = new Planner();

  // Test Offline / Fallback Plan DAG
  const testProjectId = "test_planner_project_" + Date.now();
  const plan = await planner.createPlan({
    projectId: testProjectId,
    prompt: "Create a modern crypto wallet and expense tracker app with riverpod and local storage",
  });

  assert(plan.steps.length > 0, "Planner creates steps");
  const hasTreeStep = plan.steps.some(s => s.tool === "getProjectTree");
  assert(hasTreeStep, "Plan starts with getProjectTree inspection");

  const hasCreateStep = plan.steps.some(s => s.tool === "flutterCreate");
  assert(hasCreateStep, "Plan creates standard Flutter SDK boilerplate for new projects");

  const hasNoTemplateMarker = !plan.steps.some(s => 
    typeof s.input?.path === "string" && s.input.path.includes("TEMPLATE_GENERATION_MARKER")
  );
  assert(hasNoTemplateMarker, "Plan does NOT use fake TEMPLATE_GENERATION_MARKER");

  const hasPubGetStep = plan.steps.some(s => s.tool === "flutterPubGet");
  assert(hasPubGetStep, "Plan includes dependency resolution step");

  const hasAnalyzeStep = plan.steps.some(s => s.tool === "flutterAnalyze");
  assert(hasAnalyzeStep, "Plan includes flutterAnalyze step");

  // ----------------------------------------------------
  // TEST 4: Response Parser
  // ----------------------------------------------------
  console.log("\n--- 4. Testing AI Response Parser ---");
  const parser = new AIResponseParser();

  const mockPlanJson = JSON.stringify({
    summary: "Task Management App",
    architecture: "Clean Architecture",
    dependencies: ["flutter_riverpod", "go_router"],
    steps: [
      {
        id: "step-1",
        action: "create",
        path: "lib/main.dart",
        description: "Create main app",
        dependsOn: [],
        critical: true,
      }
    ],
    validation: ["flutter analyze"],
    risks: [],
  });
  const parsedPlan = parser.parsePlan(mockPlanJson);
  assert(parsedPlan.summary === "Task Management App", "Parser correctly parses engineering plan JSON");
  assert(parsedPlan.steps.length === 1, "Parser extracts plan steps");

  const mockGenJson = JSON.stringify({
    files: [
      {
        path: "pubspec.yaml",
        operation: "create",
        content: "name: task_app\ndependencies:\n  flutter:\n    sdk: flutter\n",
      },
      {
        path: "lib/main.dart",
        operation: "create",
        content: "void main() => runApp(const MyApp());",
      },
    ],
    commands: ["flutter pub get"],
    notes: ["Generated production app"],
  });
  const parsedGen = parser.parseGeneration(mockGenJson);
  assert(parsedGen.files.length === 2, "Parser extracts generated files with full paths");
  assert(parsedGen.files[0].path === "pubspec.yaml", "Parser handles pubspec.yaml creation");

  const mockRepairJson = JSON.stringify({
    diagnosis: "Missing import for Riverpod ProviderScope",
    files: [
      {
        path: "lib/main.dart",
        operation: "update",
        content: "import 'package:flutter_riverpod/flutter_riverpod.dart';\nvoid main() => runApp(const ProviderScope(child: MyApp()));",
      },
    ],
    validationCommands: ["flutter analyze"],
  });
  const parsedRepair = parser.parseRepair(mockRepairJson);
  assert(parsedRepair.diagnosis.includes("Missing import"), "Parser correctly extracts repair diagnosis");
  assert(parsedRepair.files.length === 1, "Parser extracts repaired files");

  // ----------------------------------------------------
  // SUMMARY
  // ----------------------------------------------------
  console.log("\n========================================");
  console.log(`📊 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("========================================\n");
}

runTestSuite().catch(console.error);
