import { Controller, Post, Body, Get, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { TrustAccountingService } from './trust-accounting.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { TrustTransactionType } from './entities/trust-transaction.entity';

@Controller('v1/trust-accounting')
export class TrustAccountingController {
  constructor(private readonly trustService: TrustAccountingService) {}

  @Post('accounts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async createAccount(@Request() req, @Body() body: { firmId: string; clientId: string; accountName: string }) {
    return this.trustService.createAccount(body.firmId, body.clientId, body.accountName);
  }

  @Post('accounts/:id/transactions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async recordTransaction(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { type: TrustTransactionType; amount: number; purpose: string; reference?: string; externalReference?: string }
  ) {
    return this.trustService.recordTransaction(id, req.user.id || req.user.userId, body);
  }

  @Get('accounts/:id/ledger')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getLedger(@Param('id') id: string) {
    return this.trustService.getAccountLedger(id);
  }

  @Get('firm/:firmId/accounts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FIRM)
  async getFirmAccounts(@Param('firmId') firmId: string) {
    return this.trustService.findByFirm(firmId);
  }
}
