import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards, Request } from '@nestjs/common';
import { ClientsService } from './clients.service';

@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.clientsService.findOne(id);
  }

  @Post(':id/verify')
  async verify(@Param('id') id: string, @Body() body: { bvn: string }) {
    return this.clientsService.verifyKYC(id, body.bvn);
  }

  // CRM Endpoints for Lawyers
  @Get('lawyer/all')
  async findAll(@Request() req: any) {
    // Assuming AuthGuard attaches user to req
    const lawyerId = req.user.id;
    return this.clientsService.findAllByLawyer(lawyerId);
  }

  @Post('lawyer/add')
  async create(@Request() req: any, @Body() body: any) {
    const lawyerId = req.user.id;
    return this.clientsService.createLawyerClient(lawyerId, body);
  }

  @Get('lawyer/:id')
  async findLawyerClient(@Param('id') id: string) {
    return this.clientsService.findLawyerClientById(id);
  }

  @Patch('lawyer/:id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.clientsService.updateLawyerClient(id, body);
  }

  @Delete('lawyer/:id')
  async remove(@Param('id') id: string) {
    return this.clientsService.deleteLawyerClient(id);
  }
}
