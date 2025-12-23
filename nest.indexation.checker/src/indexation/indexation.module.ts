import { Module } from '@nestjs/common';
import { IndexationController } from './indexation.controller';
import { IndexationService } from './indexation.service';
import { UrlIndexationRecord } from './entity/url.record.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
    imports: [
        TypeOrmModule.forFeature([UrlIndexationRecord]),
        ScheduleModule.forRoot(),
    ],
    controllers: [IndexationController],
    providers: [IndexationService],
})
export class IndexationModule {}
