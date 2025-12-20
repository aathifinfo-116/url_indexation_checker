import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { appConfig } from './config/app.config';

// Import project modules
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { IndexationModule } from './indexation/indexation.module';

const  ENV = process.env.ENV_MODE;

@Module({
  imports: [
    // Feature Modules
    AuthModule,
    AdminModule,
    IndexationModule,
    // Initialize Global Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      // Priority: check for .env file first
      envFilePath: !ENV ? '.env' : `.env.${ENV.trim()}`,
      load: [appConfig],
    }),

    // Initialize Database Connection Asyncly
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('database.host'),
        port: config.get<number>('database.port'),
        username: config.get<string>('database.username'),
        password: config.get<string>('database.password'),
        database: config.get<string>('database.name'),
        // Auto-load @Entity() classes from project
        autoLoadEntities: config.get<boolean>('database.autoLoadEntities'),
        synchronize: config.get<boolean>('database.synchronize'), 
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}