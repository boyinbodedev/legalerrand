import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Firm } from '../../users/entities/firm.entity';

export enum SponsorshipStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

@Entity('sponsorships')
export class Sponsorship extends BaseEntity {
  @ManyToOne(() => Firm)
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'student_id' })
  student: User;

  @Column({
    type: 'enum',
    enum: SponsorshipStatus,
    default: SponsorshipStatus.PENDING,
  })
  status: SponsorshipStatus;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amountFunded: number;

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  endDate: Date;

  @Column({ default: true })
  rightOfFirstRefusal: boolean;

  @Column({ type: 'text', nullable: true })
  terms: string;
}
