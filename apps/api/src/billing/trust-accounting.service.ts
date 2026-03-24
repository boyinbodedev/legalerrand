import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection, DataSource } from 'typeorm';
import { TrustAccount } from './entities/trust-account.entity';
import { TrustTransaction, TrustTransactionType } from './entities/trust-transaction.entity';
import { Firm } from '../users/entities/firm.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TrustAccountingService {
  constructor(
    @InjectRepository(TrustAccount)
    private readonly trustAccountRepository: Repository<TrustAccount>,
    @InjectRepository(TrustTransaction)
    private readonly trustTransactionRepository: Repository<TrustTransaction>,
    private readonly dataSource: DataSource,
  ) {}

  async createAccount(firmId: string, clientId: string, accountName: string) {
    const accountNumber = `TA-${firmId.slice(0, 4)}-${clientId.slice(0, 4)}-${Date.now().toString().slice(-6)}`;
    
    const account = this.trustAccountRepository.create({
      accountName,
      accountNumber,
      firm: { id: firmId } as Firm,
      client: { id: clientId } as User,
      balance: 0,
    });

    return this.trustAccountRepository.save(account);
  }

  async recordTransaction(
    accountId: string, 
    userId: string, 
    data: { type: TrustTransactionType; amount: number; purpose: string; reference?: string; externalReference?: string }
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const account = await queryRunner.manager.findOne(TrustAccount, { 
        where: { id: accountId },
        lock: { mode: 'pessimistic_write' } 
      });

      if (!account) throw new NotFoundException('Trust account not found');

      // Update balance logic
      const amountNum = Number(data.amount);
      if (data.type === TrustTransactionType.DEPOSIT) {
        account.balance = Number(account.balance) + amountNum;
      } else {
        if (Number(account.balance) < amountNum) {
          throw new ConflictException('Insufficient funds in trust account');
        }
        account.balance = Number(account.balance) - amountNum;
      }

      await queryRunner.manager.save(account);

      const transaction = queryRunner.manager.create(TrustTransaction, {
        ...data,
        trustAccount: account,
        performedBy: { id: userId } as User,
        date: new Date(),
      });

      const savedTransaction = await queryRunner.manager.save(transaction);
      await queryRunner.commitTransaction();

      return { account, transaction: savedTransaction };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async getAccountLedger(accountId: string) {
    const account = await this.trustAccountRepository.findOne({
      where: { id: accountId },
      relations: ['transactions', 'transactions.performedBy', 'client', 'client.profile'],
      order: { transactions: { date: 'DESC' } as any }
    });

    if (!account) throw new NotFoundException('Trust account not found');
    return account;
  }

  async findByFirm(firmId: string) {
    return this.trustAccountRepository.find({
      where: { firm: { id: firmId } },
      relations: ['client', 'client.profile'],
    });
  }
}
