import request from "supertest";

import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import { GenericContainer, type StartedTestContainer } from "testcontainers";
import { execSync } from "node:child_process";
import { createApp } from "../src/app.ts";
import {
  DatabaseDrizzle,
  type DatabaseManager,
} from "../src/infra/database/DatabaseConfig.ts";
import { usersTable } from "../src/infra/database/schema.ts";

const userFailure = {
  id: "f33c5d89-d204-4e43-9e01-b99222477350",
  email: "failure@failure.com",
  password: "12345678910",
  username: "failure",
};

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

    await dbManager.getDatabase().insert(usersTable).values(userFailure);
  }, 60000);

  afterAll(async () => {
    await dbManager.disconnect();
    await container.stop();
  });

  it("should return code 201", async () => {
    const app = createApp(dbManager);
    const res = await request(app)
      .post("/user/create")
      .send({
        email: "success@success.com",
        password: "12345678910",
        username: "success",
      })
      .expect(201)
      .expect("Content-Type", /json/);

    expect(res.body.email).toBe("success@success.com");
  });

  it("should return code 409 when email is already used", async () => {
    const app = createApp(dbManager);
    const user = {
      email: userFailure.email,
      password: "12345678910",
      username: "failure",
    };
    const res = await request(app).post("/user/create").send(user).expect(409);
  });

  it("should return code 409 when email is already used", async () => {
    const app = createApp(dbManager);
    const user = {
      email: userFailure.email,
      password: "12345678910",
      username: "failure",
    };
    const res = await request(app).post("/user/create").send(user).expect(409);
  });

  it("should return code 400 when email is malformed", async () => {
    const app = createApp(dbManager);
    const user = {
      email: "aaaaaaaaaaaaa",
      password: "12345678910",
      username: "failure",
    };
    const res = await request(app).post("/user/create").send(user).expect(400);
  });

  it("should return code 400 when password is short", async () => {
    const app = createApp(dbManager);
    const user = {
      email: "test@test.com",
      password: "123",
      username: "failure",
    };
    const res = await request(app).post("/user/create").send(user).expect(400);
  });

  it("should return code 400 when username is too long", async () => {
    const app = createApp(dbManager);
    const user = {
      email: "test@test.com",
      password: "123",
      username: "failurefailurefailurefailurefailure",
    };
    const res = await request(app).post("/user/create").send(user).expect(400);
  });
});
