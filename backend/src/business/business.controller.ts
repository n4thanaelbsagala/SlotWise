import { BadRequestException, Body, Controller, NotFoundException, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { OwnerGuard } from '../auth/owner.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto } from './business.dto';
import { CreateServiceDto, HoursDto } from './setup.dto';

type AuthRequest = { user: { sub: string } };

@Controller('businesses')
@UseGuards(OwnerGuard)
export class BusinessController {
  constructor(private prisma: PrismaService) {}

  @Post()
  create(@Req() req: AuthRequest, @Body() dto: CreateBusinessDto) {
    return this.prisma.business.create({ data: { ...dto, ownerId: req.user.sub } });
  }

  @Post(':id/services')
  async addService(@Req() req: AuthRequest, @Param('id') id: string, @Body() dto: CreateServiceDto) {
    await this.checkOwner(id, req.user.sub);
    return this.prisma.service.create({ data: { ...dto, businessId: id } });
  }

  @Put(':id/hours')
  async setHours(@Req() req: AuthRequest, @Param('id') id: string, @Body() { days }: HoursDto) {
    await this.checkOwner(id, req.user.sub);
    if (days.some((d) => d.endMinute <= d.startMinute)) {
      throw new BadRequestException('Closing time must be after opening time');
    }
    await this.prisma.$transaction([
      this.prisma.availability.deleteMany({ where: { businessId: id } }),
      this.prisma.availability.createMany({ data: days.map((d) => ({ ...d, businessId: id })) }),
    ]);
    return { saved: days.length };
  }

  private async checkOwner(id: string, ownerId: string) {
    const business = await this.prisma.business.findFirst({ where: { id, ownerId } });
    if (!business) throw new NotFoundException('Business not found');
  }
}
