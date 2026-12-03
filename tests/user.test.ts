import request from "supertest";

import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import { GenericContainer, type StartedTestContainer } from "testcontainers";
import { execSync } from "node:child_process";
import { createApp } from "../src/app.ts";
import {
  DatabaseDrizzle,
  type DatabaseManager,
} from "../src/infra/database/DatabaseConfig.ts";

describe("GET /user", () => {
  let container: StartedTestContainer;
  let dbManager: DatabaseManager;
  beforeAll(async () => {
    container = await new GenericContainer("postgres")
      .withExposedPorts({ container: 5432, host: 5432 })
      .withEnvironment({
        POSTGRES_PASSWORD: "password",
        POSTGRES_USER: "user",
        POSTGRES_DB: "db",
      })
      .start();

    dbManager = DatabaseDrizzle.create();
    execSync("pnpm drizzle-kit push", {
      stdio: "inherit",
    });
  }, 60000);

  afterAll(async () => {
    await dbManager.disconnect();
    await container.stop();
  });

  it("shoul return code 201", async () => {
    const app = createApp(dbManager);
    const res = await request(app)
      .post("/user")
      .send({
        email: "test@test.com",
        password: "12345678910",
        username: "teste",
      })
      .expect(201)
      .expect("Content-Type", /json/);

    expect(res.body.email).toBe("test@test.com");
  });

  it("should return code 409", async () => {
    const app = createApp(dbManager);
    const user = {
      email: "fail@failure.com",
      password: "12345678910",
      username: "failure",
    };

    await request(app)
      .post("/user")
      .send(user)
      .expect(201)
      .expect("Content-Type", /json/);

    const res = await request(app).post("/user").send(user).expect(409);
  });
});
