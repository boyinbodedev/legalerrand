import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Assignment } from './assignment.entity';

@Entity('courses')
export class Course extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column()
  category: string;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @OneToMany(() => Assignment, (assignment) => assignment.course)
  assignments: Assignment[];
}
