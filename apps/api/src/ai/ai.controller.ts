import { Controller, Post, Get, Body, UploadedFile, UseInterceptors, UseGuards, Request, Param } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('v1/ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('draft')
  @UseGuards(JwtAuthGuard)
  async draft(@Request() req: any, @Body() body: any) {
    return this.aiService.draftDocument(req.user.id, body);
  }

  @Post('review')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('document'))
  async review(@Request() req: any, @UploadedFile() file: any, @Body() body: any) {
    return this.aiService.reviewDocument(req.user.id, file, body);
  }

  @Post('triage')
  async triage(@Request() req: any, @Body() body: any) {
    // If user is authenticated, we pass user ID to track the session
    const userId = req.user?.id;
    return this.aiService.triage(body, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('triage/session')
  async createSession(@Request() req: any) {
    return this.aiService.createTriageSession(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('triage/session/:id')
  async getSession(@Param('id') id: string) {
    return this.aiService.getTriageSession(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('triage/history')
  async getHistory(@Request() req: any) {
    return this.aiService.getTriageHistory(req.user.id);
  }

  @Post('explain-clause')
  async explain(@Body() body: { clauseText: string; jurisdiction: string }) {
    return this.aiService.explainClause(body.clauseText, body.jurisdiction);
  }

  @Post('bar-simulator')
  @UseGuards(JwtAuthGuard)
  async barSimulator(@Body() body: { subject: string; difficulty: string }) {
    return this.aiService.generateMockExam(body.subject, body.difficulty);
  }
}
