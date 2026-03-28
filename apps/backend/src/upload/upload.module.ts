import { Module } from "@nestjs/common";
import { ActivitiesModule } from "../activities/activities.module";
import { PrismaModule } from "../prisma/prisma.module";
import { UploadController } from "./upload.controller";

@Module({
  imports: [ActivitiesModule, PrismaModule],
  controllers: [UploadController],
})
export class UploadModule {}
