// gRPC status ALREADY_EXISTS (Connect code 6): Zitadel answers it when the email / login name is taken.
const ALREADY_EXISTS = 6;

export function isAlreadyExistsError(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: unknown }).code === ALREADY_EXISTS;
}
