export type Nullable<T> = T | null;

export function assertUnreachable(value: never): never {
  throw new Error(`Unreachable: ${String(value)}`);
}

