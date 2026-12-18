import type { Result } from "../../../shared/results/Result.ts";

export interface IAuthToken {
  sign: () => Promise<Result<string, string>>;
  verify: (data: string | Uint8Array) => Promise<Result<boolean, string>>;
}
