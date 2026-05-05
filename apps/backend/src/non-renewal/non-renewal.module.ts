import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { NonRenewalController } from "./non-renewal.controller";
import { NonRenewalService } from "./non-renewal.service";

@Module({
  imports: [PrismaModule],
  controllers: [NonRenewalController],
  providers: [NonRenewalService],
  exports: [NonRenewalService],
})
export class NonRenewalModule {}
