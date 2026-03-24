import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Matter } from './matter.entity';

@Entity('messages')
export class Message extends BaseEntity {
  @Column({ type: 'text' })
  content: string;

  @ManyToOne(() => Matter, (matter) => matter.messages)
  matter: Matter;

  @ManyToOne(() => User)
  sender: User;
}
