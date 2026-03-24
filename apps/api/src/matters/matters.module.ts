import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MattersService } from './matters.service';
import { CourtDiaryService } from './court-diary.service';
import { MattersController } from './matters.controller';
import { CourtEventController } from './court-event.controller';
import { Matter } from './entities/matter.entity';
import { Message } from './entities/message.entity';
import { Bid } from './entities/bid.entity';
import { CourtEvent } from './entities/court-event.entity';
import { Document } from '../workspace/entities/document.entity';
import { PaymentsModule } from '../payments/payments.module';
import { UsersModule } from '../users/users.module';
import { MattersRepository } from './matters.repository';
import { MessagesRepository } from './messages.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Matter, Message, Document, Bid, CourtEvent]),
    PaymentsModule,
    UsersModule
  ],
  providers: [MattersService, CourtDiaryService, MattersRepository, MessagesRepository],
  controllers: [MattersController, CourtEventController],
  exports: [MattersService, CourtDiaryService, MattersRepository, MessagesRepository],
})
export class MattersModule {}
