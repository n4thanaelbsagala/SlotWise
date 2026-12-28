import { Module } from '@nestjs/common';
import { BusinessModule } from '../business/business.module';
import { BookingController } from './booking.controller';

@Module({ imports: [BusinessModule], controllers: [BookingController] })
export class BookingModule {}
