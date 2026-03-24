import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  async sendMail(to: string | string[], subject: string, content: string) {
    // Mocking email sending for now
    const recipients = Array.isArray(to) ? to : [to];
    
    this.logger.log(`📧 Sending email to ${recipients.length} recipients...`);
    this.logger.log(`Subject: ${subject}`);
    this.logger.log(`Content: ${content.substring(0, 50)}...`);
    
    // In a real scenario, integrate with Nodemailer, SendGrid, Amazon SES, etc.
    return { success: true, messageId: `mock_${Date.now()}` };
  }
}
