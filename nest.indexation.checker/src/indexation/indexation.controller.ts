import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { IndexationService } from './indexation.service';
import { UrlIndexationRecord } from './entity/url.record.entity';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateUrlIndexationDto } from './dto/create.indexation.dto';

@Controller('indexation/urls')
export class IndexationController {

    constructor(
        private readonly indexationService: IndexationService,
    ) {}

    @Get('')
    public async getUrls(): Promise<UrlIndexationRecord[]> {
        // Fetch and return all URL indexation records
        return this.indexationService.getAllUrls();
    }

    @Get('seed-with-defaults')
    public  seedDataBasedWithDefaults() {
        // Seed the database with default URL records
        return this.indexationService.seedDataBasedWithDefaults();
    }

    @Post('manual-check')
    public async runManualCheck() {
        // Run a manual indexation check for all URLs
        const startTime = new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Colombo' })

        // Execute the manual URL indexation check
        const indexationResult = await this.indexationService.runManualUrlCheck();

        const endTime = new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Colombo' })

        // Return a summary of the indexation check
        return {
            message: `Indexation check completed. Started at ${startTime} and Ended at ${endTime}`,
            data: indexationResult,
        }
    }

    @Post('manual-check/:id')
    public async runSingleManualCheck(@Param('id', ParseIntPipe) id: number) {
        // Run a manual indexation check for a single URL by its ID
        const startTime = new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Colombo' })

        // Execute the manual URL indexation check
        const indexationResult = await this.indexationService.runSingleManualUrlCheck(id);

        const endTime = new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Colombo' })

        // Return a summary of the indexation check
        return {
            message: `Indexation check completed. Started at ${startTime} and Ended at ${endTime} and status: ${indexationResult.status} `,
            data: indexationResult,
        }
    }

    @Post('upload-excel')
    @UseInterceptors(FileInterceptor('file'))
    public async uploadIndexationExcelFile(@UploadedFile() file: Express.Multer.File) {
        // Handle the upload and processing of an Excel file containing URLs
        return this.indexationService.uploadIndexationExcelFile(file.buffer);
    }

    @Post('add-url')
    public async addSingleUrlForIndexation(@Body() createDto: CreateUrlIndexationDto) {
        // Add a single URL for indexation checking
        const result = await this.indexationService.createUrlIndexationRecord(createDto);
        return {
            success: true,
            message: 'URL added to indexation check successfully',
            data: result
        };
    }

    @Delete('delete-url/:id')
    public async deleteSingleUrlRecord(@Param('id', ParseIntPipe) id: number) {
        // Delete a single URL indexation record by its ID
        await this.indexationService.deleteSingleUrlRecord(id);
        return {
            success: true,
            message: 'URL indexation record deleted successfully',
        };
    }


}
