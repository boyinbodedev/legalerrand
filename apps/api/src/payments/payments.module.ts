import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaystackService } from './paystack.service';
import { Payment } from './entities/payment.entity';
import { Invoice } from './entities/invoice.entity';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { Matter } from '../matters/entities/matter.entity';
import { TimeEntry } from '../billing/entities/time-entry.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, Matter, Invoice, TimeEntry])],
  controllers: [PaymentsController],
  providers: [PaymentsService, PaystackService],
  exports: [PaymentsService, PaystackService, TypeOrmModule],
})
export class PaymentsModule {}
