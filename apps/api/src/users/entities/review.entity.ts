import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from './user.entity';

@Entity('reviews')
export class Review extends BaseEntity {
  @Column({ type: 'decimal', precision: 3, scale: 2 })
  rating: number;

  @Column({ type: 'text' })
  comment: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'lawyerId' })
  lawyer: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'clientId' })
  client: User;
}
