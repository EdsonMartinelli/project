export type AuthErrorKind =
  "INTERNAL" | "USER_DOES_NOT_EXIST" | "INVALID_LOGIN_FIELDS";

export interface AuthError {
  readonly kind: AuthErrorKind;
  readonly message: string;
}

export class UserDoesNotExist implements AuthError {
  public readonly kind = "USER_DOES_NOT_EXIST";
  public readonly message: string = "User does not exist!";
}
export class AuthInternalError implements AuthError {
  public readonly kind = "INTERNAL";
  public readonly message: string = "Internal Error!";
}
export class InvalidLoginFields implements AuthError {
  public readonly kind = "INVALID_LOGIN_FIELDS";
  public readonly message: string = "Fields are invalid!";
}
