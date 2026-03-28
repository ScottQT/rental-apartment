import { ForbiddenException, Injectable } from "@nestjs/common";
import { ActivityEntity, ActivityType } from "@prisma/client";
import { ActivitiesService } from "../activities/activities.service";
import { LandlordsRepository } from "../landlords/landlords.repository";
import { CreatePropertyDto } from "./dto/create-property.dto";
import { PropertiesRepository } from "./properties.repository";
import { Role } from "../common/auth/roles";

type JwtUser = { sub: string; role: Role };

@Injectable()
export class PropertiesService {
  constructor(
    private readonly landlordsRepo: LandlordsRepository,
    private readonly propertiesRepo: PropertiesRepository,
    private readonly activities: ActivitiesService,
  ) {}

  async create(currentUser: JwtUser, dto: CreatePropertyDto) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can create property");
    }

    const landlordProfile = await this.landlordsRepo.findProfileByUserId(
      currentUser.sub,
    );
    if (!landlordProfile) {
      throw new ForbiddenException("Missing landlord profile");
    }

    const property = await this.propertiesRepo.create({
      landlordId: landlordProfile.id,
      name: dto.name,
      address: dto.address,
    });

    await this.activities.record({
      userId: currentUser.sub,
      type: ActivityType.CREATE_PROPERTY,
      entity: ActivityEntity.PROPERTY,
      entityId: property.id,
      description: `Created property "${property.name}"`,
      metadata: { address: property.address },
    });

    return { data: property };
  }

  async list(currentUser: JwtUser) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can list properties");
    }

    const landlordProfile = await this.landlordsRepo.findProfileByUserId(currentUser.sub);
    if (!landlordProfile) {
      throw new ForbiddenException("Missing landlord profile");
    }

    const properties = await this.propertiesRepo.listByLandlord(landlordProfile.id);
    return { data: properties };
  }
}

