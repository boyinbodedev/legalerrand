import { Controller, Get, Post, Param, UseGuards, Request, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TemplatesService } from './templates.service';

@Controller('v1/templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  async getAll() {
    return this.templatesService.findAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.templatesService.findOne(id);
  }

  @Post(':id/purchase')
  @UseGuards(JwtAuthGuard)
  async purchase(@Param('id') id: string, @Request() req) {
    return this.templatesService.purchase(id, req.user.userId);
  }

  @Post(':id/generate')
  @UseGuards(JwtAuthGuard)
  async generate(@Param('id') id: string, @Body() body: { matterId: string; values: Record<string, string> }) {
    return this.templatesService.generateFromTemplate(id, body.matterId, body.values);
  }
}
