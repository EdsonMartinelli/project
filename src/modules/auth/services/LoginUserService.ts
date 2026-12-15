import { ResultBuilder, type Result } from "../../../shared/results/Result.ts";
import type { IHasher } from "../../../shared/hash/Hasher.ts";
import { UserDoesNotExist } from "../../user/errors/UserError.ts";
import {
  AuthServiceDTO,
  type LoginUserServiceDTO,
} from "../dtos/AuthServiceDTOs.ts";
import type { AuthError } from "../errors/AuthErrors.ts";
import type { IAuthRepository } from "../repositories/IAuthRepository.ts";

type LoginAndUser = {
  user: AuthServiceDTO;
  login: LoginUserServiceDTO;
};
export class LoginUserService {
  private authRepository: IAuthRepository;
  private hasher: IHasher;

  constructor(authRepository: IAuthRepository, hasher: IHasher) {
    this.authRepository = authRepository;
    this.hasher = hasher;
  }

  public async login(
    data: LoginUserServiceDTO,
  ): Promise<Result<{ message: string }, AuthError>> {
    return ResultBuilder.ok(data)
      .asynchronous()
      .bind(this.searchUserInDB)
      .bind(this.validateUserPassword)
      .finish();
  }

  private searchUserInDB = async (
    userInfo: LoginUserServiceDTO,
  ): Promise<Result<LoginAndUser, AuthError>> => {
    const user = await this.authRepository.authByEmail(userInfo.email);

    return ResultBuilder.unwrap(user, {
      onSuccess: (data): Result<LoginAndUser, AuthError> => {
        return ResultBuilder.ok({
          user: AuthServiceDTO.create({
            id: data.id,
            email: data.email,
            password: data.password,
            username: data.username,
          }),
          login: userInfo,
        });
      },
      onFailure: (error): Result<LoginAndUser, AuthError> => {
        return ResultBuilder.fail(error);
      },
    });
  };

  private validateUserPassword = async (
    data: LoginAndUser,
  ): Promise<Result<{ message: string }, AuthError>> => {
    const comparedPassword = await this.hasher.compare(
      data.login.password,
      data.user.password,
    );

    return ResultBuilder.unwrap(comparedPassword, {
      onSuccess: (data): Result<{ message: string }, AuthError> => {
        return ResultBuilder.ok({
          message: "User do login with success",
        });
      },
      onFailure: (error): Result<{ message: string }, AuthError> => {
        return ResultBuilder.fail(new UserDoesNotExist());
      },
    });
  };
}
