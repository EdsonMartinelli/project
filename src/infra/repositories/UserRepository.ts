import { DrizzleQueryError, eq } from "drizzle-orm";
import type { IUserRepository } from "../../modules/user/repositories/IUserRepository.ts";
import type { DatabaseManager } from "../database/DatabaseConfig.ts";
import { UserRepositoryDTO } from "./dtos/UserRepositoryDTOs.ts";
import { ResultBuilder, type Result } from "../../shared/results/Result.ts";
import {
  DuplicatedUser,
  InternalError,
  UserDoesNotExist,
  type UserError,
} from "../../modules/user/errors/UserError.ts";
import { DatabaseError } from "pg";
import { PGConstraints } from "../database/constraints/PGConstraints.ts";
import { usersTable } from "../database/schema.ts";
import { UserServiceDTO } from "../../modules/user/dtos/UserServiceDTOs.ts";

export class UserRepository implements IUserRepository {
  private databaseManager: DatabaseManager;

  constructor(database: DatabaseManager) {
    this.databaseManager = database;
  }
  async createUser(
    newUser: UserServiceDTO,
  ): Promise<Result<UserServiceDTO, UserError>> {
    try {
      const userToInsert = UserRepositoryDTO.create({
        id: newUser.id,
        email: newUser.email,
        password: newUser.password,
        username: newUser.username,
      });

      await this.databaseManager
        .getDatabase()
        .insert(usersTable)
        .values(userToInsert);

      return ResultBuilder.ok(newUser);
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
  ): Promise<Result<UserServiceDTO, UserError>> {
    try {
      const users = await this.databaseManager
        .getDatabase()
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email));
      if (users[0] == undefined) {
        return ResultBuilder.fail(new UserDoesNotExist());
      }

      const user = UserServiceDTO.create({
        id: users[0].id,
        email: users[0].email,
        password: users[0].password,
        username: users[0].username,
      });

      return ResultBuilder.ok(user);
    } catch (e: unknown) {
      return ResultBuilder.fail(new InternalError());
    }
  }
}
