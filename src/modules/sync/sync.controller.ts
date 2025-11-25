import { Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SyncService } from './sync.service';

@ApiTags('sync')
@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('manual')
  @ApiOperation({ summary: 'Trigger manual synchronization with Contentful' })
  @ApiResponse({ status: 200, description: 'Sync completed successfully' })
  async manualSync() {
    return this.syncService.executeSyncJob();
  }
}
