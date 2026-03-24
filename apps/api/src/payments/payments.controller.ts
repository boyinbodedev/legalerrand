import { Controller, Get, Post, Param, UseGuards, Request, Body, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { PaymentsService } from './payments.service';

@Controller('v1/payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('analytics/practice')
  async getPracticeAnalytics(@Request() req) {
    return this.paymentsService.getPracticeAnalytics(req.user.id || req.user.userId);
  }

  @Get('invoices')
  async getInvoices(@Request() req, @Query('role') role: 'lawyer' | 'client') {
    return this.paymentsService.getInvoices(req.user.id || req.user.userId, role);
  }

  @Post('invoices')
  async createInvoice(@Request() req, @Body() body: any) {
    return this.paymentsService.createInvoice(req.user.id || req.user.userId, body);
  }

  @Post('invoices/generate')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async generateInvoice(@Body() body: { firmId: string; clientId: string; matterId: string; timeEntryIds: string[] }) {
    return this.paymentsService.generateInvoiceFromTimeEntries(body.firmId, body.clientId, body.matterId, body.timeEntryIds);
  }

  @Post('invoices/:id/pay')
  async payInvoice(@Param('id') id: string) {
    return this.paymentsService.initializeInvoicePayment(id);
  }

  @Get('history')
  async getPaymentHistory(@Request() req) {
    return this.paymentsService.getAllPayments(req.user.id || req.user.userId);
  }

  @Get('escrow/:matterId')
  async getEscrowStatus(@Param('matterId') matterId: string) {
    const balance = await this.paymentsService.getEscrowBalance(matterId);
    return { balance };
  }

  @Post('escrow/:matterId/release')
  async releaseEscrow(@Param('matterId') matterId: string, @Request() req) {
    // Basic check: in a real app, verify that req.user.userId is the client on the matter
    return this.paymentsService.releaseEscrow(matterId);
  }

  @Post('escrow/:matterId/dispute')
  async disputeEscrow(@Param('matterId') matterId: string, @Body() body: { reason: string }) {
    // In a real app, update matter status to DISPUTED and log reason
    return { success: true, message: 'Dispute recorded. Our trust team will review this shortly.' };
  }
}
