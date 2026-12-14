import { eq } from "drizzle-orm";
import { usersTable } from "../database/schema.ts";
import { ResultBuilder, type Result } from "../../shared/results/Result.ts";
import type { DatabaseManager } from "../database/DatabaseConfig.ts";
import {
  InternalError,
  UserDoesNotExist,
  type AuthError,
} from "../../modules/auth/errors/AuthErrors.ts";
import type { IAuthRepository } from "../../modules/auth/repositories/IAuthRepository.ts";
import { UserServiceDTO } from "../../modules/user/dtos/UserServiceDTOs.ts";

export class AuthRepository implements IAuthRepository {
  private databaseManager: DatabaseManager;

  constructor(database: DatabaseManager) {
    this.databaseManager = database;
  }
  async authByEmail(email: string): Promise<Result<UserServiceDTO, AuthError>> {
    try {
      const users = await this.databaseManager
        .getDatabase()
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email));
      if (users[0] == undefined) {
        return ResultBuilder.fail(new UserDoesNotExist());
      }
      return ResultBuilder.ok(UserServiceDTO.create(users[0]));
    } catch (e: unknown) {
      return ResultBuilder.fail(new InternalError());
    }
  }
}
