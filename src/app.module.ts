import { Module } from '@nestjs/common';
import { ChatModule } from './modules/chat.module.js';
import { HealthController } from './presentation/http/health.controller.js';

@Module({
  imports: [ChatModule],
  controllers: [HealthController],
})
export class AppModule {}
