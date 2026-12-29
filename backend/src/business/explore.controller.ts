import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const fields = { id: true, name: true, category: true, address: true, description: true, photoUrl: true };

@Controller('businesses')
export class ExploreController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list() {
    return this.prisma.business.findMany({ where: { isPublished: true }, select: fields });
  }

  @Get(':id')
  async one(@Param('id') id: string) {
    const business = await this.prisma.business.findFirst({
      where: { id, isPublished: true },
      select: { ...fields, services: true },
    });
    if (!business) throw new NotFoundException();
    return business;
  }
}
