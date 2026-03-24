import { Controller, Post, Body, Get, Param, UseGuards, Request, Query } from '@nestjs/common';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('v1/billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('time')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER, UserRole.ADMIN, UserRole.FIRM)
  async recordTime(@Request() req, @Body() body: any) {
    return this.billingService.recordTime({
      ...body,
      lawyerId: req.user.id || req.user.userId,
      firmId: body.firmId // Assuming firmId is passed in body if needed
    });
  }

  @Get('firm/:firmId/report')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmReport(
    @Param('firmId') firmId: string,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    return this.billingService.getFirmTimeReport(
      firmId,
      new Date(start),
      new Date(end),
    );
  }

  @Get('lawyer/me/performance')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER)
  async getMyPerformance(
    @Request() req,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    return this.billingService.getLawyerPerformanceReport(
      req.user.id || req.user.userId,
      new Date(start),
      new Date(end),
    );
  }

  @Get('firm/:firmId/entries')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmEntries(
    @Param('firmId') firmId: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.billingService.findByFirm(
      firmId,
      start ? new Date(start) : undefined,
      end ? new Date(end) : undefined,
    );
  }
}
