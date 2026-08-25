import request from "supertest";
import { createApp } from "../../src/app";

describe("health endpoint", () => {
  const app = createApp();

  it("returns healthy response", async () => {
    const response = await request(app)
      .get("/health")
      .expect(200);

    expect(response.body.status).toBe("ok");
    expect(response.body.service).toBe(
      "flutterforge-backend",
    );
  });
});

describe("404 handling", () => {
  const app = createApp();

  it("returns structured 404 response", async () => {
    const response = await request(app)
      .get("/does-not-exist")
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});
