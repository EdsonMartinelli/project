import { eq } from "drizzle-orm";
import { usersTable } from "../database/schema.ts";
import { ResultBuilder, type Result } from "../../shared/results/Result.ts";
import type { DatabaseManager } from "../database/DatabaseConfig.ts";
import type { IAuthRepository } from "../../modules/auth/services/IAuthRepository.ts";
import { AuthRepositoryDTO } from "./dtos/AuthRepositoryDTOs.ts";
import {
  AuthInternalError,
  type AuthError,
} from "../../modules/auth/errors/AuthErrors.ts";

export class AuthRepository implements IAuthRepository {
  private databaseManager: DatabaseManager;

  constructor(database: DatabaseManager) {
    this.databaseManager = database;
  }
  async authByEmail(
    email: string,
  ): Promise<Result<AuthRepositoryDTO | null, AuthError>> {
    try {
      const users = await this.databaseManager
        .getDatabase()
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email))
        .limit(1);
      if (users[0] === undefined) {
        return ResultBuilder.ok(null);
      }
      return ResultBuilder.ok(
        AuthRepositoryDTO.create({
          id: users[0].id,
          email: users[0].email,
          password: users[0].password,
          username: users[0].username,
        }),
      );
    } catch (e: unknown) {
      return ResultBuilder.fail(new AuthInternalError());
    }
  }
}
