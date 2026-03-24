import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Matter } from '../../matters/entities/matter.entity';
import { Firm } from '../../users/entities/firm.entity';

@Entity('time_entries')
export class TimeEntry extends BaseEntity {
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  hours: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: true })
  isBillable: boolean;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  hourlyRate: number;

  @Column({ type: 'timestamp' })
  date: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'lawyer_id' })
  lawyer: User;

  @ManyToOne(() => Matter, { nullable: true })
  @JoinColumn({ name: 'matter_id' })
  matter: Matter;

  @ManyToOne(() => Firm)
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @Column({ default: false })
  isInvoiced: boolean;
}
