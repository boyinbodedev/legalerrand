import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Document } from './entities/document.entity';
import { AiSession } from './entities/ai-session.entity';
import { WorkspaceService } from './workspace.service';
import { WorkspaceController } from './workspace.controller';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document, AiSession]),
    forwardRef(() => AiModule),
  ],
  controllers: [WorkspaceController],
  providers: [WorkspaceService],
  exports: [TypeOrmModule, WorkspaceService],
})
export class WorkspaceModule {}
