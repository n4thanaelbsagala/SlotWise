import { Injectable, NotFoundException } from '@nestjs/common';
import { DateTime } from 'luxon';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SlotsService {
  constructor(private prisma: PrismaService) {}

  async findService(id: string) {
    const service = await this.prisma.service.findFirst({
      where: { id, business: { isPublished: true } },
      include: { business: true },
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async freeSlots(serviceId: string, date: string) {
    const service = await this.findService(serviceId);
    const businessId = service.businessId;
    const day = DateTime.fromISO(date, { zone: service.business.timeZone });
    const hours = await this.prisma.availability.findFirst({
      where: { businessId, weekday: day.weekday % 7 },
    });
    if (!day.isValid || !hours) return [];

    const at = (m: number) =>
      m === 1440 ? day.plus({ days: 1 }) : day.set({ hour: Math.floor(m / 60), minute: m % 60 });
    const open = at(hours.startMinute);
    const close = at(hours.endMinute);
    const overlaps = {
      businessId,
      startsAt: { lt: close.toJSDate() },
      endsAt: { gt: open.toJSDate() },
    };
    const busy = [
      ...(await this.prisma.booking.findMany({
        where: { ...overlaps, status: { in: ['PENDING', 'CONFIRMED'] } },
      })),
      ...(await this.prisma.timeOff.findMany({ where: overlaps })),
    ];

    const free: string[] = [];
    const length = { minutes: service.durationMin };
    for (let start = open; start.plus(length) <= close; start = start.plus(length)) {
      const end = start.plus(length);
      const taken = busy.some((b) => start.toJSDate() < b.endsAt && end.toJSDate() > b.startsAt);
      if (!taken && start > DateTime.now()) free.push(start.toISO()!);
    }
    return free;
  }
}
