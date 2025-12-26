import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FittingModule } from './fitting/fitting.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    FittingModule,
  ],
})
export class AppModule {}
