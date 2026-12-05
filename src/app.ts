import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import { createUserRoutes } from "./routes/user.routes.ts";
import { createHealthCheckRouter } from "./routes/health.routes.ts";
import type { DatabaseManager } from "./infra/database/DatabaseConfig.ts";

export function createApp(databaseManager: DatabaseManager) {
  const app: Express = express();

  app.use(cors());
  app.use(helmet());
  app.use(express.json());

  app.use("/user", createUserRoutes(databaseManager));
  app.use("/health-check", createHealthCheckRouter());
  return app;
}
