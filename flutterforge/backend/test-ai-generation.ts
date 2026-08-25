import "dotenv/config";
import { ModelRouterService } from "./src/services/ai/modelRouter.service";
import { PromptService } from "./src/services/ai/prompt.service";
import { AIResponseParser } from "./src/services/ai/responseParser.service";

async function testAIGeneration() {
  const prompt = `Create a complete Flutter task management app with:
- Clean architecture (data, domain, presentation layers)
- Riverpod for state management
- GoRouter for navigation
- Multiple screens: Home (task list), Add Task, Task Detail, Settings
- Local storage with SharedPreferences for offline support
- Task model: id, title, description, dueDate, priority, completed, category
- Categories: Personal, Work, Shopping, Health
- Priority levels: Low, Medium, High, Urgent
- Features: add/edit/delete tasks, mark complete, filter by category/priority, search
- Dark/Light theme with Material 3
- Proper error handling and loading states`;

  console.log("=== Testing AI Code Generation ===");
  
  const router = new ModelRouterService();
  const promptService = new PromptService();
  const parser = new AIResponseParser();

  const codePrompt = promptService.buildCodeGenerationPrompt(prompt, {
    projectName: "test-task-app",
    files: [],
  });

  console.log("System prompt length:", codePrompt.system.length);
  console.log("User prompt length:", codePrompt.user.length);

  const codeResponse = await router.generate({
    role: "generation",
    messages: [
      { role: "system", content: codePrompt.system },
      { role: "user", content: codePrompt.user },
    ],
    maxTokens: 32_768,
  });

  console.log("\n=== AI Response ===");
  console.log("Content length:", codeResponse.content.length);
  console.log("First 500 chars:", codeResponse.content.substring(0, 500));
  console.log("Last 500 chars:", codeResponse.content.substring(codeResponse.content.length - 500));

  try {
    const generated = parser.parseGeneration(codeResponse.content);
    console.log("\n=== Parsed Generation ===");
    console.log("Files count:", generated.files.length);
    generated.files.forEach((f, i) => console.log(`  ${i + 1}. ${f.path} (${f.operation}) - ${f.content?.length || 0} chars`));
    console.log("Commands:", generated.commands);
    console.log("Notes:", generated.notes);
  } catch (e) {
    console.error("Parse error:", e);
    console.log("Raw response:", codeResponse.content);
  }
}

testAIGeneration();