import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { OwnerGuard } from '../auth/owner.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto } from './business.dto';

@Controller('businesses')
export class BusinessController {
  constructor(private prisma: PrismaService) {}

  @Post()
  @UseGuards(OwnerGuard)
  create(@Req() req: { user: { sub: string } }, @Body() dto: CreateBusinessDto) {
    return this.prisma.business.create({ data: { ...dto, ownerId: req.user.sub } });
  }
}
