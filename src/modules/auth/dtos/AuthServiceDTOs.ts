import z from "zod";
import { ResultBuilder, type Result } from "../../../shared/results/Result.ts";
import { InvalidLoginFields, type AuthError } from "../errors/AuthErrors.ts";
import { UserConstraints } from "../../../constraints/UserConstraints.ts";

const loginUserSchema = z.strictObject({
  email: z.email(),
  password: z
    .string()
    .max(UserConstraints.PASSWORD_MAX_LENGTH)
    .min(UserConstraints.PASSWORD_MIN_LENGTH),
});

export class LoginUserServiceDTO {
  public readonly email: string;
  public readonly password: string;

  private constructor(data: { email: string; password: string }) {
    this.email = data.email;
    this.password = data.password;
  }

  static create(
    data: Record<string, string>,
  ): Result<LoginUserServiceDTO, AuthError> {
    const result = loginUserSchema.safeParse(data);
    if (!result.success) return ResultBuilder.fail(new InvalidLoginFields());
    return ResultBuilder.ok(new LoginUserServiceDTO(result.data));
  }
}

export class AuthServiceDTO {
  public readonly id: string;
  public readonly email: string;
  public readonly password: string;
  public readonly username: string;

  private constructor(data: {
    id: string;
    email: string;
    password: string;
    username: string;
  }) {
    this.id = data.id;
    this.email = data.email;
    this.password = data.password;
    this.username = data.username;
  }

  static create(data: AuthServiceDTO): AuthServiceDTO {
    return new AuthServiceDTO(data);
  }
}
