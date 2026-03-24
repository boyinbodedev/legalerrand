import { Controller, Post, Body, Get, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { IntakeService } from './intake.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { IntakeStatus } from './entities/intake-form.entity';

@Controller('v1/intake')
export class IntakeController {
  constructor(private readonly intakeService: IntakeService) {}

  @Post()
  async createIntake(@Body() body: any) {
    return this.intakeService.create(body);
  }

  @Get('firm/:firmId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmIntakes(@Param('firmId') firmId: string) {
    return this.intakeService.findByFirm(firmId);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: IntakeStatus; notes?: string },
  ) {
    return this.intakeService.updateStatus(id, body.status, body.notes);
  }

  @Post(':id/convert')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async convertToMatter(
    @Param('id') id: string,
    @Body() body: { responsiblePartnerId: string; supervisingAssociateId?: string },
  ) {
    return this.intakeService.convertToMatter(
      id,
      body.responsiblePartnerId,
      body.supervisingAssociateId,
    );
  }
}
