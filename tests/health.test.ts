import request from "supertest";
import { app } from "../src/app.ts";
import { describe, expect, it } from "@jest/globals";

describe("GET /health-check", () => {
  it("retorna status 200", async () => {
    const res = await request(app)
      .get("/health-check")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(res.body).toEqual({ message: "health check passed!" });
  });
});
