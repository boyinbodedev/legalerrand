import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimeEntry } from './entities/time-entry.entity';
import { TrustAccount } from './entities/trust-account.entity';
import { TrustTransaction } from './entities/trust-transaction.entity';
import { BillingController } from './billing.controller';
import { TrustAccountingController } from './trust-accounting.controller';
import { BillingService } from './billing.service';
import { TrustAccountingService } from './trust-accounting.service';
import { BillingRepository } from './billing.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([TimeEntry, TrustAccount, TrustTransaction]),
  ],
  controllers: [BillingController, TrustAccountingController],
  providers: [BillingService, TrustAccountingService, BillingRepository],
  exports: [BillingService, TrustAccountingService],
})
export class BillingModule {}
