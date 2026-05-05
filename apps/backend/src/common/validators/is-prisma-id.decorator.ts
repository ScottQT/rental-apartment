import { applyDecorators } from "@nestjs/common";
import { IsString, MaxLength, MinLength } from "class-validator";

/**
 * Prisma string ids use `@default(cuid())` (and similar), not RFC UUIDs.
 * `IsUUID()` rejects valid database ids — use this for path/body id fields instead.
 */
export function IsPrismaId() {
  return applyDecorators(IsString(), MinLength(1), MaxLength(128));
}
