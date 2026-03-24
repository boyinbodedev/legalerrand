import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { AnalyticsService } from './analytics.service';

@Controller('v1/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('lawyer/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER)
  async getMyAnalytics(@Request() req) {
    return this.analyticsService.getLawyerAnalytics(req.user.userId);
  }

  @Get('firm/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FIRM, UserRole.ADMIN)
  async getMyFirmAnalytics(@Request() req) {
    return this.analyticsService.getFirmAnalytics(req.user.id || req.user.userId);
  }

  @Get('firm/capacity')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FIRM, UserRole.ADMIN)
  async getFirmCapacity(@Request() req) {
    return this.analyticsService.getFirmCapacityDashboard(req.user.id || req.user.userId);
  }
}
