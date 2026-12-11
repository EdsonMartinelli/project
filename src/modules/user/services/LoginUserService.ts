import { ResultBuilder, type Result } from "../../../shared/results/Result.ts";
import { LoginUserServiceDTO } from "../dtos/UserServiceDTOs.ts";
import type { IUserRepository } from "../repositories/IUserRepository.ts";
import type { IHasher } from "../../../shared/hash/Hasher.ts";
import { UserDoesNotExist, type UserError } from "../errors/UserError.ts";
import type { UserRepositoryDTO } from "../dtos/UserRepositoryDTOs.ts";

type LoginAndUser = {
  user: UserRepositoryDTO;
  login: LoginUserServiceDTO;
};
export class LoginUserService {
  private userRepository: IUserRepository;
  private hasher: IHasher;

  constructor(userRepository: IUserRepository, hasher: IHasher) {
    this.userRepository = userRepository;
    this.hasher = hasher;
  }

  public async login(
    data: LoginUserServiceDTO,
  ): Promise<Result<{ message: string }, UserError>> {
    return ResultBuilder.ok(data)
      .asynchronous()
      .bind(this.searchUserInDB)
      .bind(this.validateUserPassword)
      .finish();
  }

  private searchUserInDB = async (
    userInfo: LoginUserServiceDTO,
  ): Promise<Result<LoginAndUser, UserError>> => {
    const user = await this.userRepository.findUserByEmail(userInfo.email);

    return ResultBuilder.unwrap(user, {
      onSuccess: (data): Result<LoginAndUser, UserError> => {
        return ResultBuilder.ok({
          user: data,
          login: userInfo,
        });
      },
      onFailure: (error): Result<LoginAndUser, UserError> => {
        return ResultBuilder.fail(error);
      },
    });
  };

  private validateUserPassword = async (
    data: LoginAndUser,
  ): Promise<Result<{ message: string }, UserError>> => {
    const x = await this.hasher.compare(
      data.login.password,
      data.user.password,
    );

    return ResultBuilder.unwrap(x, {
      onSuccess: (data): Result<{ message: string }, UserError> => {
        return ResultBuilder.ok({
          message: "User do login with success",
        });
      },
      onFailure: (error): Result<{ message: string }, UserError> => {
        return ResultBuilder.fail(new UserDoesNotExist());
      },
    });
  };
}
