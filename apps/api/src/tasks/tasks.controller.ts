import { Controller, Get, Post, Body, Param, UseGuards, Request, Query, Patch } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { TaskStatus } from './entities/task.entity';

@Controller('v1/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM, UserRole.LAWYER)
  async createTask(@Body() body: any) {
    return this.tasksService.createTask(body);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM, UserRole.LAWYER)
  async updateStatus(@Param('id') id: string, @Body() body: { status: TaskStatus }) {
    return this.tasksService.updateStatus(id, body.status);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyTasks(@Request() req) {
    return this.tasksService.findByUser(req.user.id || req.user.userId);
  }

  @Get('matter/:matterId')
  @UseGuards(JwtAuthGuard)
  async getMatterTasks(@Param('matterId') matterId: string) {
    return this.tasksService.findByMatter(matterId);
  }

  @Get('firm/:firmId/deadlines')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmDeadlines(@Param('firmId') firmId: string, @Query('days') days?: number) {
    return this.tasksService.getDeadlines(firmId, days);
  }

  @Get('firm/:firmId/overdue')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmOverdue(@Param('firmId') firmId: string) {
    return this.tasksService.getOverdueTasks(firmId);
  }
}
