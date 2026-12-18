import type { Result } from "../results/Result.ts";

export interface HasherError {
  readonly kind: string;
  readonly message: string;
}

export class HashInternalError implements HasherError {
  public readonly kind = "INTERNAL";
  public readonly message: string = "Internal Error!";
}

export interface IHasher {
  hash(value: string): Promise<Result<string, HasherError>>;
  compare(value: string, hash: string): Promise<Result<boolean, HasherError>>;
}
