import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { EnvConfig } from "../../config/EnvConfig.ts";

type DatabaseType = ReturnType<typeof drizzle>;
type PoolType = Pool;

export interface DatabaseManager {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  getDatabase: () => DatabaseType;
}

export class DatabaseDrizzle implements DatabaseManager {
  private pool: PoolType;
  private database: DatabaseType;

  constructor(pool: PoolType, database: DatabaseType) {
    this.pool = pool;
    this.database = database;
  }

  static create(): DatabaseManager {
    const pool = new Pool({
      connectionString: EnvConfig.get().databaseURL(),
    });

    const database = drizzle({ client: pool });
    return new DatabaseDrizzle(pool, database);
  }

  async connect() {
    await this.database.execute(`select 1`);
  }

  async disconnect() {
    await this.pool.end();
  }

  getDatabase(): DatabaseType {
    return this.database;
  }
}
