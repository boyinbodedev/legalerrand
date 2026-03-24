import { Controller, Get, Post, Body, Param, Patch, Delete, Request } from '@nestjs/common';
import { MarketingService } from './marketing.service';

@Controller('marketing')
export class MarketingController {
  constructor(private readonly marketingService: MarketingService) {}

  @Get('campaigns/all')
  async findAll(@Request() req: any) {
    const lawyerId = req.user.id;
    return this.marketingService.findAllByLawyer(lawyerId);
  }

  @Post('campaigns/add')
  async create(@Request() req: any, @Body() body: any) {
    const lawyerId = req.user.id;
    return this.marketingService.createCampaign(lawyerId, body);
  }

  @Get('campaigns/:id')
  async findOne(@Param('id') id: string) {
    return this.marketingService.findOne(id);
  }

  @Patch('campaigns/:id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.marketingService.updateCampaign(id, body);
  }

  @Delete('campaigns/:id')
  async remove(@Param('id') id: string) {
    return this.marketingService.deleteCampaign(id);
  }

  @Post('campaigns/:id/send')
  async send(@Param('id') id: string) {
    return this.marketingService.sendCampaign(id);
  }
}
