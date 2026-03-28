import { Module } from "@nestjs/common";
import { ChatModule } from "../chat/chat.module";
import { ContractsModule } from "../contracts/contracts.module";
import { PrismaModule } from "../prisma/prisma.module";
import { ContractDocumentsController } from "./contract-documents.controller";
import { ContractDocumentsService } from "./contract-documents.service";

@Module({
  imports: [PrismaModule, ContractsModule, ChatModule],
  controllers: [ContractDocumentsController],
  providers: [ContractDocumentsService],
  exports: [ContractDocumentsService],
})
export class ContractDocumentsModule {}
