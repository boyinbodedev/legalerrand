import { Controller, Post, Get, Body, Param, UseGuards, Request, Delete, Patch } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from './entities/user.entity';
import { FirmService } from './firm.service';

@Controller('v1/firms')
export class FirmController {
  constructor(private readonly firmService: FirmService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createFirm(@Body() body: { name: string, bio?: string, registrationNumber?: string }, @Request() req) {
    return this.firmService.createFirm(req.user.userId, body);
  }

  @Post(':id/associates')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FIRM)
  async addAssociate(@Param('id') id: string, @Body() body: { email: string }) {
    return this.firmService.addAssociate(id, body.email);
  }

  @Delete(':id/associates/:associateId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FIRM)
  async removeAssociate(@Param('id') id: string, @Param('associateId') associateId: string) {
    return this.firmService.removeAssociate(id, associateId);
  }

  @Patch(':id/associates/:associateId/role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FIRM)
  async updateAssociateRole(@Param('id') id: string, @Param('associateId') associateId: string, @Body() body: { role: UserRole }) {
    return this.firmService.updateAssociateRole(id, associateId, body.role);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FIRM)
  async getMyFirm(@Request() req) {
    return this.firmService.getFirmByAdmin(req.user.userId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getFirm(@Param('id') id: string) {
    return this.firmService.getFirmDetails(id);
  }
}
