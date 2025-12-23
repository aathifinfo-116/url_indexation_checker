import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Enable CORS for all origins 
  // Precise CORS configuration for production-ready security
  app.enableCors({
    origin: 'http://localhost:5173', // Must match your React/Vite URL exactly
    methods: 'GET,POST,PUT,DELETE,OPTIONS',
    credentials: true, // Required because your frontend is sending withCredentials: true
    allowedHeaders: 'Content-Type, Authorization',
  });

  // Set global API prefix
  app.setGlobalPrefix('api/v1');

  // Enable global validation pipe
  app.useGlobalPipes(new ValidationPipe());

  //  Start the application
  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();
