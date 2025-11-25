import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContentfulService } from './contentful.service';
import { SyncLog } from './entities/sync-log.entity';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private readonly contentfulService: ContentfulService,
    @InjectRepository(SyncLog)
    private readonly syncLogRepository: Repository<SyncLog>,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleHourlySync() {
    this.logger.log('Starting hourly sync job');
    await this.executeSyncJob();
  }

  async executeSyncJob() {
    const syncLog = this.syncLogRepository.create({
      startedAt: new Date(),
      success: false,
    });

    try {
      const result = await this.contentfulService.synchronize();

      syncLog.success = result.success;
      syncLog.totalFetched = result.totalFetched;
      syncLog.totalUpserted = result.totalUpserted;
      syncLog.totalSkipped = result.totalSkipped;
      syncLog.lastProductUpdatedAt = result.lastProductUpdatedAt;
      syncLog.duration = result.duration;
      syncLog.completedAt = new Date();
      syncLog.errorMessage = null;

      this.logger.log(
        `Sync completed: ${result.totalUpserted} upserted, ${result.totalSkipped} skipped`,
      );
    } catch (error: unknown) {
      syncLog.success = false;
      syncLog.completedAt = new Date();
      syncLog.errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error('Sync failed', error);
    } finally {
      await this.syncLogRepository.save(syncLog);
    }

    return syncLog;
  }
}
