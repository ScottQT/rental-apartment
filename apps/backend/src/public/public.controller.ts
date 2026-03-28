import { Controller, Get, Query } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { BrowseRoomsQueryDto } from "./dto/browse-rooms-query.dto";

@Controller("/api/v1/public")
export class PublicController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("rooms")
  async browseRooms(@Query() q: BrowseRoomsQueryDto) {
    const rooms = await this.prisma.room.findMany({
      where: {
        ...(q.status ? { status: q.status.toUpperCase() as never } : { status: "AVAILABLE" as never }),
        ...(q.minPrice ? { base_price: { gte: q.minPrice } } : {}),
        ...(q.maxPrice ? { base_price: { lte: q.maxPrice } } : {}),
        ...(q.minPeople ? { max_people: { gte: q.minPeople } } : {}),
        ...(q.q
          ? {
              OR: [
                { name: { contains: q.q, mode: "insensitive" } },
                { address: { contains: q.q, mode: "insensitive" } },
                { property: { name: { contains: q.q, mode: "insensitive" } } },
                { property: { address: { contains: q.q, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        status: true,
        base_price: true,
        area: true,
        max_people: true,
        images: true,
        address: true,
        deposit_amount: true,
        property: { select: { id: true, name: true, address: true } },
      },
      orderBy: { created_at: "desc" },
      take: 100,
    });

    return {
      data: rooms.map((r) => ({
        id: r.id,
        room_number: r.name,
        status: String(r.status).toLowerCase(),
        base_price: r.base_price,
        area: r.area,
        max_people: r.max_people ?? 1,
        images: r.images ?? [],
        address: r.address,
        deposit_amount: r.deposit_amount,
        property: r.property,
      })),
    };
  }
}

