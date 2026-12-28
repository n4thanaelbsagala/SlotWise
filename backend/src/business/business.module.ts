import { Module } from '@nestjs/common';
import { BusinessController } from './business.controller';
import { PublishController } from './publish.controller';
import { SlotsController } from './slots.controller';
import { SlotsService } from './slots.service';

@Module({
  controllers: [BusinessController, PublishController, SlotsController],
  providers: [SlotsService],
  exports: [SlotsService],
})
export class BusinessModule {}
