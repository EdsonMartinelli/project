export type HasherErrorKind = "INTERNAL" | "COMPARE_DOES_NOT_MATCH";

export interface HasherError {
  readonly kind: HasherErrorKind;
  readonly message: string;
}
export class CompareDoesNotMatch implements HasherError {
  public readonly kind = "COMPARE_DOES_NOT_MATCH";
  public readonly message: string = "Compare doeen't match!";
}

export class InternalHasherError implements HasherError {
  public readonly kind = "INTERNAL";
  public readonly message: string = "Internal Error!";
}
