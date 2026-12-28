import { BadRequestException, Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { IsUUID, Matches } from 'class-validator';
import { DateTime } from 'luxon';
import { PrismaService } from '../prisma/prisma.service';

export class SlotsQuery {
  @IsUUID() serviceId: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) date: string;
}

@Controller('businesses')
export class SlotsController {
  constructor(private prisma: PrismaService) {}

  @Get(':id/slots')
  async slots(@Param('id') id: string, @Query() { serviceId, date }: SlotsQuery) {
    const service = await this.prisma.service.findFirst({
      where: { id: serviceId, businessId: id, business: { isPublished: true } },
      include: { business: true },
    });
    if (!service) throw new NotFoundException();

    const day = DateTime.fromISO(date, { zone: service.business.timeZone });
    if (!day.isValid) throw new BadRequestException('Invalid date');

    const hours = await this.prisma.availability.findFirst({
      where: { businessId: id, weekday: day.weekday % 7 },
    });
    if (!hours) return [];

    const at = (m: number) =>
      m === 1440 ? day.plus({ days: 1 }) : day.set({ hour: Math.floor(m / 60), minute: m % 60 });
    const open = at(hours.startMinute);
    const close = at(hours.endMinute);
    const overlaps = {
      businessId: id,
      startsAt: { lt: close.toJSDate() },
      endsAt: { gt: open.toJSDate() },
    };

    const busy = [
      ...(await this.prisma.booking.findMany({
        where: { ...overlaps, status: { in: ['PENDING', 'CONFIRMED'] } },
      })),
      ...(await this.prisma.timeOff.findMany({ where: overlaps })),
    ];

    const free: (string | null)[] = [];
    const length = { minutes: service.durationMin };
    for (let start = open; start.plus(length) <= close; start = start.plus(length)) {
      const end = start.plus(length);
      const taken = busy.some((b) => start.toJSDate() < b.endsAt && end.toJSDate() > b.startsAt);
      if (!taken && start > DateTime.now()) free.push(start.toISO());
    }
    return free;
  }
}
