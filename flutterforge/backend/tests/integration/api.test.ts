import request from "supertest";
import { createApp } from "../../src/app";

describe("API integration", () => {
  const app = createApp();

  it("sets a request id", async () => {
    const response = await request(app)
      .get("/health")
      .expect(200);

    expect(response.headers["x-request-id"]).toBeDefined();
  });

  it("rejects malformed JSON", async () => {
    const response = await request(app)
      .post("/api/v1/projects")
      .set("Content-Type", "application/json")
      .send("{invalid");

    expect(response.status).toBeGreaterThanOrEqual(400);
  });
});
