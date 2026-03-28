import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class BookingsExpiryJob {
  private readonly logger = new Logger(BookingsExpiryJob.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Every minute. Uses CronExpression instead of step-60 in the seconds field (can break cron parsers). */
  @Cron(CronExpression.EVERY_MINUTE)
  async handle() {
    const now = new Date();
    const due = await this.prisma.booking.findMany({
      where: { status: "RESERVED", expires_at: { lt: now } },
      select: { id: true, room_id: true },
      take: 200,
    });

    if (due.length === 0) return;

    let expired = 0;
    for (const b of due) {
      const [bookingUpdated] = await this.prisma.$transaction([
        this.prisma.booking.updateMany({
          where: { id: b.id, status: "RESERVED" },
          data: { status: "EXPIRED" },
        }),
        this.prisma.room.updateMany({
          where: { id: b.room_id, status: "RESERVED" },
          data: { status: "AVAILABLE" },
        }),
      ]);
      if (bookingUpdated.count > 0) expired += 1;
    }

    this.logger.log(`Auto-expired ${expired}/${due.length} bookings`);
  }
}

