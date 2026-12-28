import { BadRequestException, Controller, NotFoundException, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { OwnerGuard } from '../auth/owner.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('businesses')
export class PublishController {
  constructor(private prisma: PrismaService) {}

  @Patch(':id/publish')
  @UseGuards(OwnerGuard)
  async publish(@Req() req: { user: { sub: string } }, @Param('id') id: string) {
    const business = await this.prisma.business.findFirst({
      where: { id, ownerId: req.user.sub },
      include: { services: true, availability: true },
    });
    if (!business) throw new NotFoundException();
    if (!business.services.length || !business.availability.length) {
      throw new BadRequestException('Add a service and hours first');
    }
    await this.prisma.business.update({ where: { id }, data: { isPublished: true } });
    return { isPublished: true };
  }
}
