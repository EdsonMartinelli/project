import { DrizzleQueryError, eq } from "drizzle-orm";
import { usersTable } from "../../../infra/database/schema.ts";
import { ResultBuilder, type Result } from "../../../shared/results/Result.ts";
import { UserRepositoryDTO } from "../dtos/UserRepositoryDTOs.ts";
import type { IUserRepository } from "./IUserRepository.ts";
import { DatabaseError } from "pg";
import { PGConstraints } from "../../../infra/database/constraints/PGConstraints.ts";
import {
  DuplicatedUser,
  InternalError,
  UserDoesNotExist,
  type UserError,
} from "../errors/UserError.ts";
import type { DatabaseManager } from "../../../infra/database/DatabaseConfig.ts";

export class UserRepository implements IUserRepository {
  private databaseManager: DatabaseManager;

  constructor(database: DatabaseManager) {
    this.databaseManager = database;
  }
  async createUser(
    user: UserRepositoryDTO,
  ): Promise<Result<UserRepositoryDTO, UserError>> {
    try {
      await this.databaseManager.getDatabase().insert(usersTable).values(user);
      return ResultBuilder.ok(user);
    } catch (e: unknown) {
      if (
        e instanceof DrizzleQueryError &&
        e.cause instanceof DatabaseError &&
        e.cause.code === PGConstraints.PG_UNIQUE_VIOLATION
      ) {
        return ResultBuilder.fail(new DuplicatedUser());
      }

      return ResultBuilder.fail(new InternalError());
    }
  }

  async findUserByEmail(
    email: string,
  ): Promise<Result<UserRepositoryDTO, UserError>> {
    try {
      const users = await this.databaseManager
        .getDatabase()
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email));
      if (users[0] == undefined) {
        return ResultBuilder.fail(new UserDoesNotExist());
      }
      return ResultBuilder.ok(users[0]);
    } catch (e: unknown) {
      return ResultBuilder.fail(new InternalError());
    }
  }
}
