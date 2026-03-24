import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntakeForm } from './entities/intake-form.entity';
import { IntakeController } from './intake.controller';
import { IntakeService } from './intake.service';
import { IntakeRepository } from './intake.repository';
import { UsersModule } from '../users/users.module';
import { MattersModule } from '../matters/matters.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([IntakeForm]),
    UsersModule,
    MattersModule,
  ],
  controllers: [IntakeController],
  providers: [IntakeService, IntakeRepository],
  exports: [IntakeService],
})
export class IntakeModule {}
