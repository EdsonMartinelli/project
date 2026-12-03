import { createApp } from "./app.ts";
import type { Server } from "http";
import { EnvConfig } from "./config/EnvConfig.ts";
import { DatabaseDrizzle } from "./infra/database/DatabaseConfig.ts";
import { unknown } from "zod";

function gracefulShutdown(signal: string, server: Server) {
  console.log(`${signal} signal received: closing HTTP server!`);
  server.close(() => {
    console.log("HTTP server closed.");
  });
}

async function bootstrap(): Promise<void> {
  const databaseManager = DatabaseDrizzle.create();
  const x = await databaseManager.connect();
  const app = createApp(databaseManager);
  const server = app.listen(EnvConfig.get().port(), () => {
    console.log(`Listening on port ${EnvConfig.get().port()}`);
  });

  process.on("SIGTERM", () => {
    gracefulShutdown("SIGTERM", server);
  });

  process.on("SIGINT", () => {
    gracefulShutdown("SIGINT", server);
  });
}

bootstrap()
  .then()
  .catch((e: unknown) => {
    console.log(e);
  });
