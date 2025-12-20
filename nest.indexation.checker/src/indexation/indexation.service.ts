import { Injectable, Logger } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { UrlIndexationRecord } from './entity/url.record.entity';
import { InjectRepository } from '@nestjs/typeorm';
import axios from 'axios';
import { Cron } from '@nestjs/schedule';
import { CreateUrlIndexationDto } from './dto/create.indexation.dto';

@Injectable()
export class IndexationService {

    // Logger instance for logging
    private readonly logger = new Logger(IndexationService.name)

    constructor(
        @InjectRepository(UrlIndexationRecord)
        private urlIndexationRepository: Repository<UrlIndexationRecord>
    ) { }


    @Cron('0 0 9 * * *', {
        name: 'daily_indexation_check',
        timeZone: 'Asia/Colombo',
    })
    async handleSchedulerIndexationCheck() {
        this.logger.log('Starting scheduler daily indexation check!')
        // Run the manual URL check as part of the scheduled task
        await this.runManualUrlCheck();
        this.logger.log('Completed scheduler daily indexation check!')
    }
    async getAllUrls() {
        // Ensure database is seeded before fetching
        this.seedDataBasedWithDefaults();

        // Fetch and return all URL indexation records, ordered by last updated time
        return await this.urlIndexationRepository.find({
            order: {
                updatedAt: 'DESC',
            },
        });
    }

    async runManualUrlCheck(): Promise<UrlIndexationRecord[]> {
        this.logger.log('Starting manual indexation check!')

        // Fetch all URL records from the database
        const indexationRecords = await this.urlIndexationRepository.find();

        // Array to hold updated records
        const updatedIndexationRecords: UrlIndexationRecord[] = [];

        // Process each URL one by one
        for (const indexationRecord of indexationRecords) {
            // Process each URL for indexation status
            const updatedIndexationRecord = await this.processSingleIndexationUrl(indexationRecord);

            // Save the updated record back to the database
            await this.urlIndexationRepository.save(updatedIndexationRecord)

            // Collect updated records to return
            updatedIndexationRecords.push(updatedIndexationRecord);
        }
        this.logger.log('Completed manual indexation check!')
        return updatedIndexationRecords;
    }

    async runSingleManualUrlCheck(id: number): Promise<UrlIndexationRecord> {
        this.logger.log('Starting manual indexation check!')

        // Fetch the specific URL record from the database
        const indexationRecord = await this.urlIndexationRepository.findOneBy({ id });

        // If record not found, throw an error
        if (!indexationRecord) {
            this.logger.error(`Indexation record with ID ${id} not found.`);
            throw new Error(`Indexation record with ID ${id} not found.`);
        }

        this.logger.log(`Re-scanning URL: ${indexationRecord.url} (Previous status: ${indexationRecord.status})`);

        // Process each URL for indexation status
        const updatedIndexationRecord = await this.processSingleIndexationUrl(indexationRecord);

        // Save the updated record back to the database
        await this.urlIndexationRepository.save(updatedIndexationRecord)

        this.logger.log('Completed single manual indexation check!')
        return updatedIndexationRecord;
    }


    private async processSingleIndexationUrl(indexationRecord: UrlIndexationRecord) {
        // Stores date/time of check
        this.logger.log(`Processing URL: ${indexationRecord.url}`)
        indexationRecord.updatedAt = new Date()
        try {
            // Simple GET request to check URL reachability
            const response = await axios.get(indexationRecord.url, { timeout: 30000 });

            // If reachable, proceed to check indexation status
            if (response.status >= 200 && response.status < 300) {
                // Mocking Google Indexation Check Logic
                // In production, use Google Search Console API here
                const isIndexed = Math.random() > 0.5;
                indexationRecord.status = isIndexed ? 'INDEXED' : 'NOT_INDEXED';
                indexationRecord.isIndexed = isIndexed;
                indexationRecord.indexationDetails = isIndexed ? 'URL is indexed by Google.' : 'URL is not indexed by Google.';
            } else {
                indexationRecord.status = 'UNREACHABLE';
                indexationRecord.indexationDetails = 'URL is reachable.';
            }
            this.logger.log(`URL: ${indexationRecord.url} checked. Status: ${indexationRecord.status}`)
        } catch (error) {
            // Handle fake/invalid URLs gracefully
            indexationRecord.status = 'INVALID';
            indexationRecord.indexationDetails = `Error ${error.message}`;
            this.logger.error('Process single check indexation. error: ${error.message}')
        }
        return indexationRecord;
    }

    async seedDataBasedWithDefaults() {
        // Check if the database is already seeded
        if (await this.urlIndexationRepository.count() === 0) {
            // Seed with default URLs
            const defaultUrls = [
                { url: 'http://example.com', indexationDetails: 'Test indexation URL Added' },
                { url: 'http://example.org', indexationDetails: 'Test indexation URL Added' },
                { url: 'http://example.net', indexationDetails: 'Test indexation URL Added' },
            ];
            // Save default URLs to the database
            await this.urlIndexationRepository.save(defaultUrls);
            return defaultUrls;
        }
        return [];
    }


    async uploadIndexationExcelFile(buffer: any) {
        this.logger.log('Processing uploaded Excel file for URL indexation records.');
        // Parse the Excel file from the buffer
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);
        const worksheet = workbook.worksheets[0];

        // Array to hold new URL records to be saved
        const recordsToSave: UrlIndexationRecord[] = [];

        // Iterate through each row in the worksheet
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1 && recordsToSave.length < 30) return; // Skip header row 

            // Extract URL from the first cell
            const url = row.getCell(1).text;
            if (url) {
                // Create a new UrlIndexationRecord entity
                const newRecord = this.urlIndexationRepository.create({
                    url: url.trim(),
                    status: 'PENDING',
                    isIndexed: false,
                    indexationDetails: 'Imported from Excel'
                });
                // Add the new record to the array
                recordsToSave.push(newRecord);
            }
        });
        this.logger.log(`Extracted ${recordsToSave.length} URL records from the Excel file.`);

        // Save all new URL records to the database
        const savedRecords = await this.urlIndexationRepository.save(recordsToSave);
        this.logger.log(`Saved ${savedRecords.length} URL records to the database.`);
        return recordsToSave;
    }


    async createUrlIndexationRecord(createDto: CreateUrlIndexationDto): Promise<UrlIndexationRecord> {
        // Create a new URL indexation record from the DTO
        const newRecord = this.urlIndexationRepository.create({
            url: createDto.url,
            status: 'PENDING',
            isIndexed: false,
            indexationDetails: 'Created via API'
        });
        // Save the new record to the database
        return this.urlIndexationRepository.save(newRecord);
    }

    async deleteSingleUrlRecord(id: number): Promise<void> {
        // Delete a URL indexation record by its ID
        await this.urlIndexationRepository.delete(id);
    }


}
