import "dotenv/config";
import { agentService } from "./src/services/agent/agent.service";
import { ensureProject } from "./src/services/agent/tools/_base";

async function testCompleteApp() {
  const projectId = "complete-app-" + Date.now();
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

  console.log("=== Testing Complete App Generation ===");
  console.log("Project ID:", projectId);
  console.log("");

  try {
    await ensureProject(projectId);
    console.log("Project directory created");

    const result = await agentService.run({
      projectId,
      prompt,
      userId: "test-user",
      maxIterations: 10,
      autoRepair: true,
      validate: true,
    });

    console.log("");
    console.log("=== Result ===");
    console.log("Success:", result.success);
    console.log("Iterations:", result.iterations);
    console.log("Changed files:", result.changedFiles.length);
    result.changedFiles.forEach(f => console.log("  - " + f));
    console.log("Errors:", result.errors.length);
    result.errors.forEach((e, i) => console.log(`  ${i + 1}. ${e.substring(0, 200)}...`));
    console.log("Summary:", result.summary);

  } catch (error) {
    console.error("Agent failed:", error);
  }
}

testCompleteApp();