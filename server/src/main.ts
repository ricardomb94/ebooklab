import 'reflect-metadata';
import {NestFactory} from '@nestjs/core';
import {AppModule} from './app.module';
import {ConfigService} from '@nestjs/config';
import {ValidationPipe} from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //Enable CORS for frontend communication
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

    //Use global validation pipe to enforce type-safe DTO 
    app.useGlobalPipes(new ValidationPipe({whitelist: true, transform: true}));

    const configService = app.get(ConfigService);
    const port = configService.get('PORT') || 3001;

    await app.listen(port);
    console.log(`App is running on: ${await app.getUrl()}`);
 }
bootstrap();