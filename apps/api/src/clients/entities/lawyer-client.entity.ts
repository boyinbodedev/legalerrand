import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Firm } from '../../users/entities/firm.entity';

@Entity('lawyer_clients')
export class LawyerClient extends BaseEntity {
  @ManyToOne(() => User)
  @JoinColumn({ name: 'lawyer_id' })
  lawyer: User;

  @Column({ name: 'lawyer_id' })
  lawyerId: string;

  @ManyToOne(() => Firm, { nullable: true })
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @Column({ name: 'firm_id', nullable: true })
  firmId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id', nullable: true })
  userId: string;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ default: true })
  isActive: boolean;
}
