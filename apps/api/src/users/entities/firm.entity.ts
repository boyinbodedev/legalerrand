import { Entity, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from './user.entity';

@Entity('firms')
export class Firm extends BaseEntity {
  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ nullable: true })
  registrationNumber: string;

  @Column({ nullable: true })
  logoUrl: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'admin_id' })
  admin: User;

  @OneToMany(() => User, (user) => (user as any).firm)
  associates: User[];

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalEscrowLiquidity: number;
}
