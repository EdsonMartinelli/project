import { hash, verify } from "argon2";
import { EnvConfig } from "../../config/EnvConfig.ts";
import { ResultBuilder, type Result } from "../results/Result.ts";
import {
  CompareDoesNotMatch,
  InternalHasherError,
  type HasherError,
} from "./errors/HasherError.ts";

export interface IHasher {
  hash(value: string): Promise<Result<string, HasherError>>;
  compare(value: string, hash: string): Promise<Result<boolean, HasherError>>;
}

export class Hasher implements IHasher {
  async hash(value: string): Promise<Result<string, HasherError>> {
    try {
      const hashedValue = await hash(value, {
        secret: Buffer.from(EnvConfig.get().secret()),
      });
      return ResultBuilder.ok(hashedValue);
    } catch (e: unknown) {
      return ResultBuilder.fail(new InternalHasherError());
    }
  }
  async compare(
    value: string,
    hash: string,
  ): Promise<Result<boolean, HasherError>> {
    try {
      if (
        await verify(hash, value, {
          secret: Buffer.from(EnvConfig.get().secret()),
        })
      ) {
        return ResultBuilder.ok(true);
      } else {
        return ResultBuilder.fail(new CompareDoesNotMatch());
      }
    } catch (err) {
      return ResultBuilder.fail(new InternalHasherError());
    }
  }
}
