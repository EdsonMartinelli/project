import type { Result } from "../../../shared/results/Result.ts";
import type { AuthRepositoryDTO } from "../dtos/AuthRepositoryDTOs.ts";
import type { AuthError } from "../errors/AuthErrors.ts";

export interface IAuthRepository {
  authByEmail: (email: string) => Promise<Result<AuthRepositoryDTO, AuthError>>;
}
