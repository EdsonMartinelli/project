import type { AuthRepositoryDTO } from "../../../infra/repositories/dtos/AuthRepositoryDTOs.ts";
import type { Result } from "../../../shared/results/Result.ts";
import type { AuthError } from "../errors/AuthErrors.ts";

export interface IAuthRepository {
  authByEmail: (
    email: string,
  ) => Promise<Result<AuthRepositoryDTO | null, AuthError>>;
}
