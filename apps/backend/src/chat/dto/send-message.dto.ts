import { Type } from "class-transformer";
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { MessageType } from "@prisma/client";

export class SendMessageDto {
  @IsEnum(MessageType)
  type!: MessageType;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  body?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  image_url?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(80)
  client_id?: string;
}
