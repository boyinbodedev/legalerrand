import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { LawyersService } from './lawyers.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('v1/lawyers')
export class LawyersController {
  constructor(private readonly lawyersService: LawyersService) {}

  @Get('me/analytics')
  @UseGuards(JwtAuthGuard)
  async getMyAnalytics(@Request() req) {
    return this.lawyersService.getAnalytics(req.user.userId);
  }

  @Get('me/consultations')
  @UseGuards(JwtAuthGuard)
  async getMyConsultations(@Request() req) {
    return this.lawyersService.getMyConsultations(req.user.userId);
  }

  @Get()
  async findAll(
    @Query() paginationDto: PaginationDto,
    @Query('specialty') specialty?: string,
    @Query('city') city?: string,
    @Query('state') state?: string,
    @Query('language') language?: string,
    @Query('minRating') minRating?: string,
    @Query('minYears') minYears?: string,
    @Query('maxFee') maxFee?: string,
    @Query('isVerified') isVerified?: string,
    @Query('isProBono') isProBono?: string,
    @Query('availability') availability?: string,
    @Query('triageContext') triageContext?: string,
  ) {
    return this.lawyersService.findAll({
      ...paginationDto,
      specialty,
      city,
      state,
      language,
      minRating: minRating ? parseFloat(minRating) : undefined,
      minYears: minYears ? parseInt(minYears) : undefined,
      maxFee: maxFee ? parseFloat(maxFee) : undefined,
      isVerified: isVerified === 'true',
      isProBono: isProBono === 'true',
      availability,
      triageContext,
    });
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.lawyersService.findBySlug(slug);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.lawyersService.findOne(id);
  }

  @Get(':id/availability')
  async getAvailability(@Param('id') id: string) {
    return this.lawyersService.getAvailability(id);
  }

  @Post(':id/book-call')
  async bookCall(
    @Param('id') id: string,
    @Body() body: { clientId: string, scheduledAt: string, durationHours?: number, agenda?: string }
  ) {
    return this.lawyersService.bookConsultation(id, body.clientId, new Date(body.scheduledAt), body.durationHours || 1, body.agenda);
  }

  @Post(':id/verify')
  async verify(@Param('id') id: string, @Body() body: { barNumber: string }) {
    return this.lawyersService.verifyBar(id, body.barNumber);
  }

  @Post('consultations/:id/start')
  @UseGuards(JwtAuthGuard)
  async startConsultation(@Param('id') id: string, @Request() req) {
    return this.lawyersService.startConsultation(id, req.user.userId);
  }

  @Post('consultations/:id/end')
  @UseGuards(JwtAuthGuard)
  async endConsultation(@Param('id') id: string, @Body() body: { notes: string }, @Request() req) {
    return this.lawyersService.endConsultation(id, req.user.userId, body.notes);
  }

  @Post('consultations/:id/sync-matter')
  @UseGuards(JwtAuthGuard)
  async syncMatter(@Param('id') id: string, @Body() body: { matterId: string }, @Request() req) {
    return this.lawyersService.syncNotesToMatter(id, req.user.userId, body.matterId);
  }
}
