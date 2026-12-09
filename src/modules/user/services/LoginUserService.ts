import { randomUUID } from "node:crypto";
import { ResultBuilder, type Result } from "../../../shared/results/Result.ts";
import {
  LoginUserServiceDTO,
  UserServiceDTO,
} from "../dtos/UserServiceDTOs.ts";
import type { IUserRepository } from "../repositories/IUserRepository.ts";
import type { IHasher } from "../../../shared/hash/Hasher.ts";
import { type UserError } from "../errors/UserError.ts";

export class LoginUserService {
  private userRepository: IUserRepository;
  private hasher: IHasher;

  constructor(userRepository: IUserRepository, hasher: IHasher) {
    this.userRepository = userRepository;
    this.hasher = hasher;
  }

  public async login(
    data: LoginUserServiceDTO,
  ): Promise<Result<UserServiceDTO, UserError>> {
    const user = UserServiceDTO.create({
      id: randomUUID(),
      email: data.email,
      password: data.password,
      username: "teste",
    });
    return ResultBuilder.ok(user).asynchronous().finish();
  }
}
