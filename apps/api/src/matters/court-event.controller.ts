import { Controller, Post, Body, Get, Param, UseGuards, Request, Query, Patch } from '@nestjs/common';
import { CourtDiaryService } from './court-diary.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('v1/court-events')
export class CourtEventController {
  constructor(private readonly courtDiaryService: CourtDiaryService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER, UserRole.ADMIN, UserRole.FIRM)
  async createEvent(@Request() req, @Body() body: any) {
    return this.courtDiaryService.create(body);
  }

  @Get('firm/:firmId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmDiary(
    @Param('firmId') firmId: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.courtDiaryService.findByFirm(
      firmId,
      start ? new Date(start) : undefined,
      end ? new Date(end) : undefined,
    );
  }

  @Get('matter/:matterId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getMatterDiary(@Param('matterId') matterId: string) {
    return this.courtDiaryService.findByMatter(matterId);
  }

  @Get('lawyer/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER)
  async getMyDiary(
    @Request() req,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.courtDiaryService.findByLawyer(
      req.user.id || req.user.userId,
      start ? new Date(start) : undefined,
      end ? new Date(end) : undefined,
    );
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER, UserRole.ADMIN, UserRole.FIRM)
  async updateEvent(@Param('id') id: string, @Body() body: any) {
    return this.courtDiaryService.update(id, body);
  }

  @Get('firm/:firmId/deadlines')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getUpcomingDeadlines(
    @Param('firmId') firmId: string,
    @Query('days') days?: number,
  ) {
    return this.courtDiaryService.getUpcomingDeadlines(firmId, days || 7);
  }
}
