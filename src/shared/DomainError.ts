export interface DomainError {
  readonly kind: string;
  readonly message: string;
}

export interface DomainError2 extends DomainError {
  readonly kind: string;
  readonly message: string;
}

class Teste implements DomainError2 {
  kind: string = "";
  message: string = "";
}
