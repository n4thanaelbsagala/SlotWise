import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { IsISO8601, IsUUID } from 'class-validator';
import { DateTime } from 'luxon';
import { inspect } from 'util';
import { AuthGuard } from '../auth/auth.guard';
import { SlotsService } from '../business/slots.service';
import { PrismaService } from '../prisma/prisma.service';

export class CreateBookingDto {
  @IsUUID() serviceId: string;
  @IsISO8601() startsAt: string;
}

type AuthRequest = { user: { sub: string } };

@Controller('bookings')
@UseGuards(AuthGuard)
export class BookingController {
  constructor(private prisma: PrismaService, private slots: SlotsService) {}

  @Post()
  async create(@Req() req: AuthRequest, @Body() dto: CreateBookingDto) {
    const service = await this.slots.findService(dto.serviceId);
    const start = DateTime.fromISO(dto.startsAt).setZone(service.business.timeZone);
    const free = await this.slots.freeSlots(service.id, start.toISODate()!);
    if (!free.some((s) => DateTime.fromISO(s).toMillis() === start.toMillis())) {
      throw new ConflictException('That time is not available');
    }
    try {
      return await this.prisma.booking.create({
        data: {
          customerId: req.user.sub,
          businessId: service.businessId,
          serviceId: service.id,
          startsAt: start.toJSDate(),
          endsAt: start.plus({ minutes: service.durationMin }).toJSDate(),
          status: 'CONFIRMED',
          priceCents: service.priceCents,
          depositCents: service.depositCents,
        },
      });
    } catch (e) {
      const details = inspect(e, { depth: 5 });
      if (details.includes('booking_no_overlap') || details.includes('23P01')) {
        throw new ConflictException('That time was just taken');
      }
      throw e;
    }
  }

  @Get('mine')
  mine(@Req() req: AuthRequest) {
    return this.prisma.booking.findMany({
      where: { customerId: req.user.sub },
      include: { service: true, business: { select: { name: true, timeZone: true } } },
      orderBy: { startsAt: 'asc' },
    });
  }

  @Patch(':id/cancel')
  async cancel(@Req() req: AuthRequest, @Param('id') id: string) {
    const booking = await this.prisma.booking.findFirst({
      where: { id, customerId: req.user.sub, status: 'CONFIRMED' },
    });
    if (!booking) throw new NotFoundException();
    if (booking.startsAt.getTime() - Date.now() < 24 * 60 * 60 * 1000) {
      throw new BadRequestException('Too late to cancel');
    }
    return this.prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
  }
}
