import { IsUUID } from "class-validator";

export class SendContractDocumentDto {
  @IsUUID()
  conversationId!: string;
}
