import request from "supertest";
import { createApp } from "../src/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import {
  DatabaseDrizzle,
  type DatabaseManager,
} from "../src/infra/database/DatabaseConfig.ts";

describe("GET /health-check", () => {
  let dbManager: DatabaseManager;
  beforeAll(async () => {
    dbManager = DatabaseDrizzle.create();
  });

  afterAll(async () => {
    await dbManager.disconnect();
  });
  it("retorna status 200", async () => {
    const res = await request(createApp(dbManager))
      .get("/health-check")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(res.body).toEqual({ message: "health check passed!" });
  });
});
