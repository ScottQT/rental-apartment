import { Module } from "@nestjs/common";
import { ContractsModule } from "../contracts/contracts.module";
import { ChatController } from "./chat.controller";
import { ChatGateway } from "./chat.gateway";
import { ChatService } from "./chat.service";
import { OffersController } from "./offers.controller";

@Module({
  imports: [ContractsModule],
  controllers: [ChatController, OffersController],
  providers: [ChatService, ChatGateway],
  exports: [ChatService],
})
export class ChatModule {}
