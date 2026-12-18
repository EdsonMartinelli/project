import { jwtVerify, SignJWT } from "jose";
import { EnvConfig } from "../../config/EnvConfig.ts";
import { ResultBuilder, type Result } from "../../shared/results/Result.ts";
import type { IAuthToken } from "../../modules/auth/services/IAuthToken.ts";

export class AuthToken implements IAuthToken {
  public async sign(): Promise<Result<string, string>> {
    try {
      const secret = new TextEncoder().encode(EnvConfig.get().jwtSecret());
      const jwt = await new SignJWT({ teste: "teste" })
        .setProtectedHeader({ alg: "HS256" })
        .sign(secret);

      return ResultBuilder.ok(jwt);
    } catch (e: unknown) {
      return ResultBuilder.fail("fail");
    }
  }

  public async verify(
    jwt: string | Uint8Array,
  ): Promise<Result<boolean, string>> {
    try {
      const secret = new TextEncoder().encode(EnvConfig.get().jwtSecret());
      const { payload, protectedHeader } = await jwtVerify(jwt, secret);
      return ResultBuilder.ok(true);
    } catch (e: unknown) {
      return ResultBuilder.fail("fail");
    }
  }
}
