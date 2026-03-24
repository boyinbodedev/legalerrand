import { Controller, Get, Post, Body, Param, UseGuards, Request, UploadedFile, UseInterceptors, Patch, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MattersService } from './matters.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { User } from '../auth/decorators/user.decorator';
import { User as UserEntity } from '../users/entities/user.entity';

@Controller('v1/matters')
export class MattersController {
  constructor(private readonly mattersService: MattersService) {}

  @Get(':id/documents')
  async getDocuments(@Param('id') id: string) {
    return this.mattersService.findDocuments(id);
  }

  @Post(':id/documents')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(@Param('id') id: string, @UploadedFile() file: any) {
    return this.mattersService.uploadDocument(id, file);
  }

  @Post()
  async create(@Body() body: any) {
    try {
      return await this.mattersService.create(body.clientId, body.lawyerId, body);
    } catch (e) {
      return { success: false, error: e.message, stack: e.stack, details: e };
    }
  }

  @Get()
  async findAll(@Request() req: any) {
    // In real app, get userId from JWT
    return this.mattersService.findAll(req.query.userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.mattersService.findOne(id);
  }

  @Get('leads/active')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER)
  async getLeads(@User() user: UserEntity) {
    // In a real app, this would use AI-powered lead matching
    // For now, return all OPEN matters
    return this.mattersService.findLeads(user.id);
  }

  @Get('firm/:firmId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmMatters(@Param('firmId') firmId: string) {
    return this.mattersService.findByFirm(firmId);
  }

  @Post(':id/messages')
  async sendMessage(@Param('id') id: string, @Body() body: { senderId: string; content: string }) {
    return this.mattersService.sendMessage(id, body.senderId, body.content);
  }

  @Post(':id/initialize-escrow')
  async initializeEscrow(@Param('id') id: string, @Body() body: { amount: number }) {
    return this.mattersService.initializeEscrow(id, body.amount);
  }

  @Post('verify-escrow')
  async verifyEscrow(@Body() body: { reference: string }) {
    return this.mattersService.verifyEscrow(body.reference);
  }

  @Post(':id/release-funds')
  async releaseFunds(@Param('id') id: string, @Body() body: { clientId: string }) {
    return this.mattersService.releaseFunds(id, body.clientId);
  }

  @Post(':id/bids')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.LAWYER)
  submitBid(
    @Param('id') id: string,
    @User() user: UserEntity,
    @Body() bidData: { amount: number; proposal: string },
  ) {
    return this.mattersService.submitBid(id, user, bidData.amount, bidData.proposal);
  }

  @Get(':id/bids')
  @UseGuards(JwtAuthGuard)
  getBids(@Param('id') id: string) {
    return this.mattersService.getBidsForMatter(id);
  }

  @Post(':id/court-diary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM, UserRole.LAWYER)
  async createCourtEvent(@Param('id') id: string, @Body() body: any) {
    return this.mattersService.createCourtEvent(id, body);
  }

  @Get(':id/court-diary')
  @UseGuards(JwtAuthGuard)
  async getMatterDiary(@Param('id') id: string) {
    return this.mattersService.getMatterDiary(id);
  }

  @Get('firm/:firmId/diary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmDiary(@Param('firmId') firmId: string, @Query('start') start: string, @Query('end') end: string) {
    return this.mattersService.getFirmDiary(firmId, new Date(start), new Date(end));
  }

  @Patch('court-diary/:eventId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM, UserRole.LAWYER)
  async updateCourtEvent(@Param('eventId') eventId: string, @Body() body: any) {
    return this.mattersService.updateCourtEvent(eventId, body);
  }

  @Patch('bids/:bidId/accept')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CLIENT)
  acceptBid(@Param('bidId') bidId: string, @User() user: UserEntity) {
    return this.mattersService.acceptBid(bidId, user);
  }
}
