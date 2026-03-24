import { Entity, Column, ManyToMany } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Profile } from './profile.entity';

@Entity('practice_areas')
export class PracticeArea extends BaseEntity {
  @Column({ unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToMany(() => Profile, (profile) => profile.practiceAreas)
  profiles: Profile[];
}
