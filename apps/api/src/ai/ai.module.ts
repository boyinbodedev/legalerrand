import { Module, forwardRef } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { MattersModule } from '../matters/matters.module';
import { WorkspaceModule } from '../workspace/workspace.module';
import { LawyersModule } from '../lawyers/lawyers.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiSession } from '../workspace/entities/ai-session.entity';
import { Document } from '../workspace/entities/document.entity';
import { AzureOpenAiProvider } from './providers/azure-openai.provider';

@Module({
  imports: [
    TypeOrmModule.forFeature([AiSession, Document]),
    MattersModule, 
    LawyersModule, 
    forwardRef(() => WorkspaceModule)
  ],
  providers: [
    {
      provide: 'AI_PROVIDER',
      useClass: AzureOpenAiProvider,
    },
    AiService
  ],
  controllers: [AiController],
  exports: [AiService, 'AI_PROVIDER'],
})
export class AiModule {}
