import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PropertiesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(input: { landlordId: string; name: string; address: string }) {
    return this.prisma.property.create({
      data: {
        landlord_id: input.landlordId,
        name: input.name,
        address: input.address,
      },
      select: { id: true, name: true, address: true, landlord_id: true },
    });
  }

  listByLandlord(landlordId: string) {
    return this.prisma.property.findMany({
      where: { landlord_id: landlordId },
      select: { id: true, name: true, address: true },
      orderBy: { created_at: "desc" },
    });
  }
}

