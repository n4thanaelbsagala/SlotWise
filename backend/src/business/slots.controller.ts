import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { IsUUID, Matches } from 'class-validator';
import { SlotsService } from './slots.service';

export class SlotsQuery {
  @IsUUID() serviceId: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) date: string;
}

@Controller('businesses')
export class SlotsController {
  constructor(private slotsService: SlotsService) {}

  @Get(':id/slots')
  async slots(@Param('id') id: string, @Query() { serviceId, date }: SlotsQuery) {
    const service = await this.slotsService.findService(serviceId);
    if (service.businessId !== id) throw new NotFoundException();
    return this.slotsService.freeSlots(serviceId, date);
  }
}
