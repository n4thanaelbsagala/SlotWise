import { Module } from '@nestjs/common';
import { BusinessController } from './business.controller';
import { PublishController } from './publish.controller';
import { SlotsController } from './slots.controller';

@Module({ controllers: [BusinessController, PublishController, SlotsController] })
export class BusinessModule {}
