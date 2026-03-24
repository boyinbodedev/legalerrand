import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('clinic_logs')
export class ClinicLog extends BaseEntity {
  @ManyToOne(() => User)
  student: User;

  @ManyToOne(() => User, { nullable: true })
  supervisor: User;

  @Column()
  activity: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'float', default: 0 })
  hours: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  date: Date;

  @Column({ type: 'timestamp', nullable: true })
  startTime: Date;

  @Column({ type: 'timestamp', nullable: true })
  endTime: Date;

  @Column({ type: 'boolean', default: false })
  isVerified: boolean;

  @Column({ type: 'text', nullable: true })
  supervisorFeedback: string;
}
