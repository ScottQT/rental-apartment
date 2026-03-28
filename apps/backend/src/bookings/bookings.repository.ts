import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class BookingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findReservedByRoom(roomId: string) {
    return this.prisma.booking.findFirst({
      where: { room_id: roomId, status: "RESERVED" },
      select: { id: true },
    });
  }

  create(input: {
    roomId: string;
    tenantId: string;
    landlordId: string;
    bookingDate: Date;
    expiresAt: Date;
  }) {
    return this.prisma.booking.create({
      data: {
        room_id: input.roomId,
        tenant_id: input.tenantId,
        landlord_id: input.landlordId,
        booking_date: input.bookingDate,
        expires_at: input.expiresAt,
      },
      select: {
        id: true,
        room_id: true,
        tenant_id: true,
        landlord_id: true,
        status: true,
        expires_at: true,
      },
    });
  }

  findById(bookingId: string) {
    return this.prisma.booking.findUnique({ where: { id: bookingId } });
  }

  cancelAndReleaseRoom(bookingId: string, roomId: string) {
    return this.prisma.$transaction([
      this.prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" },
      }),
      this.prisma.room.update({
        where: { id: roomId },
        data: { status: "AVAILABLE" },
      }),
    ]);
  }
}

