import dotenv from "dotenv";
import path from "path";
import z from "zod";

const config = z.strictObject({
  ENVIRONMENT: z.literal(["TEST", "DEVELOPMENT", "PRODUCTION"]),
  DATABASE_URL: z.string(),
  PORT: z.coerce.number().nonnegative().int(),
  HASH_SECRET: z.string(),
  JWT_SECRET: z.string(),
});

type Environment = "TEST" | "DEVELOPMENT" | "PRODUCTION";
export class EnvConfig {
  private DATABASE_URL: string;
  private PORT: number = 3000;
  private HASH_SECRET: string;
  private JWT_SECRET: string;
  private ENVIRONMENT: Environment;
  private static env: EnvConfig | null;

  private constructor(data: {
    DATABASE_URL: string;
    PORT: number;
    HASH_SECRET: string;
    JWT_SECRET: string;
    ENVIRONMENT: Environment;
  }) {
    this.DATABASE_URL = data.DATABASE_URL;
    this.PORT = data.PORT;
    this.HASH_SECRET = data.HASH_SECRET;
    this.JWT_SECRET = data.JWT_SECRET;
    this.ENVIRONMENT = data.ENVIRONMENT;
  }

  static get(): EnvConfig {
    if (this.env != null) return this.env;

    this.loadEnviromentVariables();

    const processVars = {
      DATABASE_URL: process.env.DATABASE_URL,
      PORT: process.env.PORT,
      HASH_SECRET: process.env.HASH_SECRET,
      JWT_SECRET: process.env.JWT_SECRET,
      ENVIRONMENT: process.env.APP_ENV,
    };
    const configAssert = config.safeParse(processVars);

    if (!configAssert.success)
      throw Error("Not all required environment variables are set!");
    this.env = new EnvConfig(configAssert.data);
    return this.env;
  }

  private static loadEnviromentVariables() {
    const appEnv = process.env.APP_ENV;
    if (!appEnv || appEnv === "PRODUCTION") return;

    const fileMap: Record<Exclude<Environment, "PRODUCTION">, string> = {
      TEST: ".env.test",
      DEVELOPMENT: ".env.development",
    };

    const file = fileMap[appEnv as Exclude<Environment, "PRODUCTION">];
    if (!file) return;

    dotenv.config({
      path: path.join(import.meta.dirname, `../../${file}`),
      override: false,
      quiet: true,
      debug: false,
    });
  }

  databaseURL() {
    return this.DATABASE_URL;
  }

  port() {
    return this.PORT;
  }

  hashSecret() {
    return this.HASH_SECRET;
  }

  jwtSecret() {
    return this.JWT_SECRET;
  }
}
