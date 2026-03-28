import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { RoomStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class RoomsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(roomId: string) {
    return this.prisma.room.findUnique({
      where: { id: roomId },
      include: { property: true },
    });
  }

  findActiveContract(roomId: string) {
    return this.prisma.contract.findFirst({
      where: { room_id: roomId, status: "ACTIVE" },
      select: { id: true },
    });
  }

  updateStatus(roomId: string, status: RoomStatus) {
    return this.prisma.room.update({
      where: { id: roomId },
      data: { status },
      select: { id: true, status: true },
    });
  }

  update(roomId: string, data: Prisma.RoomUpdateInput) {
    return this.prisma.room.update({
      where: { id: roomId },
      data,
      select: {
        id: true,
        property_id: true,
        name: true,
        status: true,
        base_price: true,
        area: true,
        max_people: true,
        images: true,
        latitude: true,
        longitude: true,
        address: true,
        deposit_amount: true,
      },
    });
  }

  create(input: {
    propertyId: string;
    name: string;
    basePrice: number;
    area?: number;
    maxPeople: number;
    images?: string[];
    latitude?: number;
    longitude?: number;
    address?: string;
    depositAmount?: number;
  }) {
    return this.prisma.room.create({
      data: {
        property_id: input.propertyId,
        name: input.name,
        base_price: input.basePrice,
        area: input.area ?? null,
        max_people: input.maxPeople,
        images: input.images?.length ? input.images : [],
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        address: input.address ?? null,
        deposit_amount: input.depositAmount ?? null,
      },
      select: {
        id: true,
        property_id: true,
        name: true,
        status: true,
        base_price: true,
        area: true,
        max_people: true,
        images: true,
        latitude: true,
        longitude: true,
        address: true,
        deposit_amount: true,
      },
    });
  }
}

