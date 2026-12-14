import type { Result } from "../../../shared/results/Result.ts";
import type { LoginUserServiceDTO } from "../dtos/AuthServiceDTOs.ts";
import type { AuthError } from "../errors/AuthErrors.ts";

export interface IAuthRepository {
  authByEmail: (
    email: string,
  ) => Promise<Result<LoginUserServiceDTO, AuthError>>;
}
