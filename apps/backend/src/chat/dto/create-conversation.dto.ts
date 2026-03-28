import { IsOptional, IsString } from "class-validator";

export class CreateConversationDto {
  @IsString()
  roomId!: string;

  /** Required when the current user is landlord (which tenant the thread is for). */
  @IsOptional()
  @IsString()
  tenantId?: string;
}
