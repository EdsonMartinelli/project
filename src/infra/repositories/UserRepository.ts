import { DrizzleQueryError, eq } from "drizzle-orm";
import type { IUserRepository } from "../../modules/user/services/IUserRepository.ts";
import type { DatabaseManager } from "../database/DatabaseConfig.ts";
import { UserRepositoryDTO } from "./dtos/UserRepositoryDTOs.ts";
import { ResultBuilder, type Result } from "../../shared/results/Result.ts";
import { DatabaseError } from "pg";
import { PGConstraints } from "../database/constraints/PGConstraints.ts";
import { usersTable } from "../database/schema.ts";
import type { UserServiceDTO } from "../../modules/user/dtos/UserServiceDTOs.ts";
import {
  DuplicatedUser,
  UserDoesNotExist,
  UserInternalError,
  type UserError,
} from "../../modules/user/errors/UserError.ts";

export class UserRepository implements IUserRepository {
  private databaseManager: DatabaseManager;

  constructor(database: DatabaseManager) {
    this.databaseManager = database;
  }
  async createUser(
    newUser: UserServiceDTO,
  ): Promise<Result<UserRepositoryDTO, UserError>> {
    try {
      const user = UserRepositoryDTO.create({
        id: newUser.id,
        email: newUser.email,
        password: newUser.password,
        username: newUser.username,
      });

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

      return ResultBuilder.fail(new UserInternalError());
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

      const user = UserRepositoryDTO.create({
        id: users[0].id,
        email: users[0].email,
        password: users[0].password,
        username: users[0].username,
      });

      return ResultBuilder.ok(user);
    } catch (e: unknown) {
      return ResultBuilder.fail(new UserInternalError());
    }
  }
}
