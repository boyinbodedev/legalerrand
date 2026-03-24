import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketingService } from './marketing.service';
import { MarketingController } from './marketing.controller';
import { MarketingCampaign } from './entities/marketing-campaign.entity';
import { MailService } from '../common/mail/mail.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([MarketingCampaign]),
  ],
  providers: [MarketingService, MailService],
  controllers: [MarketingController],
  exports: [MarketingService],
})
export class MarketingModule {}
