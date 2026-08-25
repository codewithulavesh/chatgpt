import "dotenv/config";
import { agentService } from "./src/services/agent/agent.service";
import { ensureProject } from "./src/services/agent/tools/_base";

async function testAgent() {
  const projectId = "test-project-" + Date.now();
  const prompt = "Create a simple Flutter counter app with a button that increments a number";

  console.log("=== Testing Agent ===");
  console.log("Project ID:", projectId);
  console.log("Prompt:", prompt);
  console.log("");

  try {
    await ensureProject(projectId);
    console.log("Project directory created");

    const result = await agentService.run({
      projectId,
      prompt,
      userId: "test-user",
      maxIterations: 5,
      autoRepair: true,
      validate: true,
    });

    console.log("");
    console.log("=== Result ===");
    console.log("Success:", result.success);
    console.log("Iterations:", result.iterations);
    console.log("Changed files:", result.changedFiles);
    console.log("Errors:", result.errors);
    console.log("Warnings:", result.warnings);
    console.log("Summary:", result.summary);

    if (result.errors.length > 0) {
      console.log("");
      console.log("=== Errors ===");
      result.errors.forEach((e, i) => console.log(`${i + 1}. ${e}`));
    }

  } catch (error) {
    console.error("Agent failed:", error);
  }
}

testAgent();