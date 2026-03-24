import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';

export enum TemplateCategory {
  CORPORATE = 'corporate',
  PROPERTY = 'property',
  FAMILY = 'family',
  EMPLOYMENT = 'employment',
  TECH = 'tech',
}

@Entity('templates')
export class Template extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: TemplateCategory,
    default: TemplateCategory.CORPORATE,
  })
  category: TemplateCategory;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({ type: 'text' })
  content: string; // The base template text with placeholders like {{client_name}}

  @Column({ type: 'json', nullable: true })
  placeholders: string[]; // ['client_name', 'date', 'amount']

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  previewUrl: string;
}
