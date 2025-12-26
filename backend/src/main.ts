import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // CORS 설정
  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
  });

  // Validation 파이프 설정
  app.useGlobalPipes(new ValidationPipe());

  await app.listen(4000);
  console.log('Backend server is running on http://localhost:4000');
}

bootstrap();
