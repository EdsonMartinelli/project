import { randomUUID } from "node:crypto";
import { ResultBuilder, type Result } from "../../../shared/results/Result.ts";
import {
  CreateUserServiceDTO,
  UserServiceDTO,
} from "../dtos/UserServiceDTOs.ts";
import type { IUserRepository } from "./IUserRepository.ts";
import { UserInternalError, type UserError } from "../errors/UserError.ts";
import type { IHasher } from "../../../shared/contracts/IHasher.ts";

export class CreateUserService {
  private userRepository: IUserRepository;
  private hasher: IHasher;

  constructor(userRepository: IUserRepository, hasher: IHasher) {
    this.userRepository = userRepository;
    this.hasher = hasher;
  }

  public async create(
    data: CreateUserServiceDTO,
  ): Promise<Result<UserServiceDTO, UserError>> {
    return this.generateUserId(data)
      .asynchronous()
      .bind(this.generatePasswordHash)
      .bind(this.saveUserInDB)
      .finish();
  }

  private generateUserId(
    data: CreateUserServiceDTO,
  ): Result<UserServiceDTO, UserError> {
    const userWithId = UserServiceDTO.create({
      id: randomUUID(),
      email: data.email,
      password: data.password,
      username: data.username,
    });
    return ResultBuilder.ok(userWithId);
  }

  private generatePasswordHash = async (
    user: UserServiceDTO,
  ): Promise<Result<UserServiceDTO, UserError>> => {
    const hashedPassword = await this.hasher.hash(user.password);
    return ResultBuilder.unwrap(hashedPassword, {
      onSuccess: (data): Result<UserServiceDTO, UserError> => {
        return ResultBuilder.ok(
          UserServiceDTO.create({ ...user, password: data }),
        );
      },
      onFailure: (error): Result<UserServiceDTO, UserError> => {
        return ResultBuilder.fail(new UserInternalError());
      },
    });
  };

  private saveUserInDB = async (
    user: UserServiceDTO,
  ): Promise<Result<UserServiceDTO, UserError>> => {
    const userCreated = await this.userRepository.createUser(user);
    return ResultBuilder.unwrap(userCreated, {
      onSuccess: (data): Result<UserServiceDTO, UserError> => {
        return ResultBuilder.ok(
          UserServiceDTO.create({
            id: data.id,
            email: data.email,
            password: data.password,
            username: data.username,
          }),
        );
      },
      onFailure: (error): Result<UserServiceDTO, UserError> => {
        return ResultBuilder.fail(new UserInternalError());
      },
    });
  };
}
