import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Template, TemplateCategory } from './entities/template.entity';
import { WorkspaceService } from '../workspace/workspace.service';

@Injectable()
export class TemplatesService {
  constructor(
    @InjectRepository(Template)
    private templateRepo: Repository<Template>,
    private workspaceService: WorkspaceService,
  ) {}

  async onModuleInit() {
    await this.seedTemplates();
  }

  async seedTemplates() {
    const templates = [
      {
        slug: 'nda',
        name: 'Non-Disclosure Agreement',
        description: 'Standard mutual or one-way confidentiality agreement for business partnerships.',
        category: TemplateCategory.CORPORATE,
        price: 5000,
        content: '# Non-Disclosure Agreement\n\nThis Agreement is made between {{disclosingParty}} and {{receivingParty}} on {{effectiveDate}}...\n\nPurpose: {{purpose}}\nDuration: {{duration}}\nGoverning Law: {{governingLaw}}',
        placeholders: ['disclosingParty', 'receivingParty', 'effectiveDate', 'purpose', 'duration', 'governingLaw'],
        isActive: true,
      },
      {
        slug: 'tenancy',
        name: 'Residential Tenancy Agreement',
        description: 'Lagos State Tenancy Law compliant agreement for residential properties.',
        category: TemplateCategory.PROPERTY,
        price: 7500,
        content: '# Residential Tenancy Agreement\n\nThis Agreement is made between {{landlordName}} (Landlord) and {{tenantName}} (Tenant) for the property at {{address}}...\n\nRent: {{rentAmount}}\nCaution Fee: {{cautionFee}}\nCommencement: {{startDate}}',
        placeholders: ['landlordName', 'tenantName', 'address', 'rentAmount', 'cautionFee', 'startDate'],
        isActive: true,
      }
    ];

    for (const t of templates) {
      const existing = await this.templateRepo.findOne({ where: { slug: t.slug } });
      if (!existing) {
        await this.templateRepo.save(this.templateRepo.create(t));
        console.log(`🌱 Seeded template: ${t.name}`);
      }
    }
  }

  async findAll() {
    return this.templateRepo.find({ where: { isActive: true } });
  }

  async findOne(idOrSlug: string) {
    let template = await this.templateRepo.findOne({ where: { id: idOrSlug } as any });
    if (!template) {
      template = await this.templateRepo.findOne({ where: { slug: idOrSlug } as any });
    }
    if (!template) throw new NotFoundException('Template not found');
    return template;
  }

  async generateFromTemplate(templateId: string, matterId: string, values: Record<string, string>) {
    const template = await this.findOne(templateId);
    
    let content = template.content;
    for (const [key, value] of Object.entries(values)) {
      const placeholder = `{{${key}}}`;
      content = content.replace(new RegExp(placeholder, 'g'), value);
    }

    // Save the generated document to the workspace
    const fileName = `${template.name} - Generated.docx`;
    const s3Key = `generated/${matterId}/${Date.now()}_${template.name.replace(/\s+/g, '_')}.docx`;
    
    const document = await this.workspaceService.createDraft(matterId, {
      fileName,
      s3Key,
      description: `Generated from template: ${template.name}`,
    });

    return { document, content };
  }

  async purchase(id: string, userId: string) {
    const template = await this.findOne(id);
    // In a real app, logic to handle payment (e.g., Paystack check)
    // and then add this template to the user's workspace/purchased items
    return { success: true, message: `Successfully purchased ${template.name}`, template };
  }
}
