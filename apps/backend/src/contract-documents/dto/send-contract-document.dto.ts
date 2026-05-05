import { IsPrismaId } from "../../common/validators/is-prisma-id.decorator";

export class SendContractDocumentDto {
  @IsPrismaId()
  conversationId!: string;
}
