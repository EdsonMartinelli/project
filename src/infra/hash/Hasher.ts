import { hash, verify } from "argon2";
import { EnvConfig } from "../../config/EnvConfig.ts";
import { ResultBuilder, type Result } from "../../shared/results/Result.ts";
import {
  HashInternalError,
  type HasherError,
  type IHasher,
} from "../../shared/contracts/IHasher.ts";

export class Hasher implements IHasher {
  async hash(value: string): Promise<Result<string, HasherError>> {
    try {
      const hashedValue = await hash(value, {
        secret: Buffer.from(EnvConfig.get().hashSecret()),
      });
      return ResultBuilder.ok(hashedValue);
    } catch (e: unknown) {
      return ResultBuilder.fail(new HashInternalError());
    }
  }
  async compare(
    value: string,
    hash: string,
  ): Promise<Result<boolean, HasherError>> {
    try {
      const verifiedHash = await verify(hash, value, {
        secret: Buffer.from(EnvConfig.get().hashSecret()),
      });
      return ResultBuilder.ok(verifiedHash);
    } catch (err) {
      return ResultBuilder.fail(new HashInternalError());
    }
  }
}
