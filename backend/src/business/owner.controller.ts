import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { OwnerGuard } from '../auth/owner.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('owner')
@UseGuards(OwnerGuard)
export class OwnerController {
  constructor(private prisma: PrismaService) {}

  @Get('business')
  async mine(@Req() req: { user: { sub: string } }) {
    const business = await this.prisma.business.findFirst({
      where: { ownerId: req.user.sub },
      include: {
        services: true,
        availability: true,
        bookings: {
          where: { status: 'CONFIRMED', startsAt: { gt: new Date() } },
          orderBy: { startsAt: 'asc' },
          include: { service: true, customer: { select: { name: true } } },
        },
      },
    });
    return { business };
  }
}
