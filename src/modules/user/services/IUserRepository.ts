import type { UserRepositoryDTO } from "../../../infra/repositories/dtos/UserRepositoryDTOs.ts";
import type { Result } from "../../../shared/results/Result.ts";
import type { UserServiceDTO } from "../dtos/UserServiceDTOs.ts";
import type { UserError } from "../errors/UserError.ts";

export interface IUserRepository {
  createUser: (
    newUser: UserServiceDTO,
  ) => Promise<Result<UserRepositoryDTO, UserError>>;
  // findUserByEmail: (
  //   email: string,
  // ) => Promise<Result<UserServiceDTO, UserError>>;
}
