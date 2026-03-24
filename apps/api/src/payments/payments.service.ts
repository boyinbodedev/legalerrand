import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { Payment, PaymentStatus, PaymentDirection } from './entities/payment.entity';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { Matter, MatterStatus } from '../matters/entities/matter.entity';
import { TimeEntry } from '../billing/entities/time-entry.entity';
import { User } from '../users/entities/user.entity';
import { Firm } from '../users/entities/firm.entity';
import { PaystackService } from './paystack.service';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,
    @InjectRepository(Invoice)
    private invoiceRepo: Repository<Invoice>,
    @InjectRepository(Matter)
    private matterRepo: Repository<Matter>,
    @InjectRepository(TimeEntry)
    private timeEntryRepo: Repository<TimeEntry>,
    private paystackService: PaystackService,
    private dataSource: DataSource,
  ) {}

  async generateInvoiceFromTimeEntries(firmId: string, clientId: string, matterId: string, timeEntryIds: string[]) {
    const timeEntries = await this.timeEntryRepo.find({
      where: { 
        id: In(timeEntryIds),
        firm: { id: firmId },
        matter: { client: { id: clientId } },
        isInvoiced: false,
        isBillable: true
      },
      relations: ['matter', 'matter.client', 'lawyer']
    });

    if (timeEntries.length === 0) throw new BadRequestException('No billable time entries found');

    const totalAmount = timeEntries.reduce((sum, entry) => sum + (Number(entry.hours) * Number(entry.hourlyRate || 0)), 0);
    const matter = timeEntries[0].matter;
    const client = matter.client;
    const lawyer = timeEntries[0].lawyer;

    const invoiceNumber = `INV-${firmId.slice(0, 4)}-${Date.now().toString().slice(-6)}`;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const invoice = queryRunner.manager.create(Invoice, {
        invoiceNumber,
        firm: { id: firmId } as Firm,
        client,
        lawyer,
        matter,
        amount: totalAmount,
        status: InvoiceStatus.PENDING,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days due
      });

      const savedInvoice = await queryRunner.manager.save(invoice);

      // Mark time entries as invoiced
      await queryRunner.manager.update(TimeEntry, { id: In(timeEntryIds) }, { isInvoiced: true });

      await queryRunner.commitTransaction();
      return savedInvoice;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async initializeInvoicePayment(invoiceId: string) {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId },
      relations: ['client', 'firm']
    });

    if (!invoice) throw new NotFoundException('Invoice not found');
    
    const reference = `INV_PAY_${invoice.id}_${Date.now()}`;
    const result = await this.paystackService.initializeTransaction(
      invoice.client.email,
      Number(invoice.amount) * 100,
      reference
    );

    invoice.paystackReference = reference;
    await this.invoiceRepo.save(invoice);

    return result;
  }

  async createInvoice(lawyerId: string, data: any): Promise<Invoice> {
    const invoice: any = this.invoiceRepo.create({
      ...data,
      lawyer: { id: lawyerId },
      status: InvoiceStatus.PENDING,
    } as any);
    return this.invoiceRepo.save(invoice);
  }

  async getInvoices(userId: string, role: 'lawyer' | 'client'): Promise<Invoice[]> {
    return this.invoiceRepo.find({
      where: role === 'lawyer' ? { lawyer: { id: userId } } : { client: { id: userId } },
      relations: ['matter', 'client', 'lawyer'],
      order: { createdAt: 'DESC' }
    });
  }

  async getPracticeAnalytics(lawyerId: string) {
    const payments = await this.paymentRepo.find({
      where: { matter: { lawyer: { id: lawyerId } }, status: PaymentStatus.RELEASED },
    });

    const invoices = await this.invoiceRepo.find({
      where: { lawyer: { id: lawyerId }, status: InvoiceStatus.PAID },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0) +
                        invoices.reduce((sum, i) => sum + Number(i.amount), 0);

    const activeMatters = await this.matterRepo.count({
      where: { lawyer: { id: lawyerId }, status: MatterStatus.IN_PROGRESS },
    });

    return {
      totalRevenue,
      activeMatters,
      paymentCount: payments.length + invoices.length,
      averageMatterValue: activeMatters > 0 ? totalRevenue / activeMatters : 0,
    };
  }

  async getEscrowBalance(matterId: string): Promise<number> {
    const matter = await this.matterRepo.findOne({ where: { id: matterId } });
    if (!matter) throw new NotFoundException('Matter not found');
    return Number(matter.escrowBalance);
  }

  async releaseEscrow(matterId: string): Promise<Matter> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const matter = await queryRunner.manager.findOne(Matter, {
        where: { id: matterId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!matter) throw new NotFoundException('Matter not found');
      if (Number(matter.escrowBalance) <= 0) {
        throw new BadRequestException('No funds in escrow to release');
      }

      // Create outbound payment record
      const payment = queryRunner.manager.create(Payment, {
        matter,
        amount: matter.escrowBalance,
        direction: PaymentDirection.OUTBOUND,
        status: PaymentStatus.RELEASED,
        releasedAt: new Date(),
        paystackReference: `rel_${Date.now()}_${matterId.slice(0, 8)}`,
      });

      await queryRunner.manager.save(payment);

      // Update matter
      matter.escrowBalance = 0;
      matter.status = MatterStatus.COMPLETED;
      const updatedMatter = await queryRunner.manager.save(matter);

      await queryRunner.commitTransaction();
      return updatedMatter;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async getAllPayments(userId: string): Promise<Payment[]> {
    // Basic filter: find payments where user is client or lawyer
    return this.paymentRepo.find({
      where: [
        { matter: { client: { id: userId } } },
        { matter: { lawyer: { id: userId } } }
      ],
      relations: ['matter'],
      order: { createdAt: 'DESC' }
    });
  }
}
