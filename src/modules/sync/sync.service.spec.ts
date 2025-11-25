import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SyncService } from './sync.service';
import { ContentfulService } from './contentful.service';
import { SyncLog } from './entities/sync-log.entity';

describe('SyncService', () => {
  let service: SyncService;

  const mockSyncLogRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockContentfulService = {
    synchronize: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SyncService,
        {
          provide: ContentfulService,
          useValue: mockContentfulService,
        },
        {
          provide: getRepositoryToken(SyncLog),
          useValue: mockSyncLogRepository,
        },
      ],
    }).compile();

    service = module.get<SyncService>(SyncService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('executeSyncJob', () => {
    it('should create a sync log on successful sync', async () => {
      const mockSyncResult = {
        success: true,
        totalFetched: 100,
        totalUpserted: 95,
        totalSkipped: 5,
        lastProductUpdatedAt: new Date(),
        duration: 5000,
        timestamp: new Date(),
      };

      const mockSyncLog = {
        startedAt: expect.any(Date) as Date,
        success: false,
      };

      mockSyncLogRepository.create.mockReturnValue(mockSyncLog);
      mockContentfulService.synchronize.mockResolvedValue(mockSyncResult);
      mockSyncLogRepository.save.mockResolvedValue({
        ...mockSyncLog,
        id: 'test-id',
      } as SyncLog);

      const result = await service.executeSyncJob();

      expect(mockSyncLogRepository.create).toHaveBeenCalledWith({
        startedAt: expect.any(Date) as Date,
        success: false,
      });
      expect(mockContentfulService.synchronize).toHaveBeenCalled();
      expect(mockSyncLogRepository.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should handle sync failure and log error', async () => {
      const mockError = new Error('Sync failed');
      const mockSyncLog = {
        startedAt: expect.any(Date) as Date,
        success: false,
      };

      mockSyncLogRepository.create.mockReturnValue(mockSyncLog);
      mockContentfulService.synchronize.mockRejectedValue(mockError);
      mockSyncLogRepository.save.mockResolvedValue({
        ...mockSyncLog,
        id: 'test-id',
        errorMessage: 'Sync failed',
      } as SyncLog);

      const result = await service.executeSyncJob();

      expect(mockContentfulService.synchronize).toHaveBeenCalled();
      expect(mockSyncLogRepository.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should set errorMessage when sync fails', async () => {
      const mockError = new Error('Connection timeout');
      const mockSyncLog = {
        startedAt: new Date(),
        success: false,
      };

      mockSyncLogRepository.create.mockReturnValue(mockSyncLog);
      mockContentfulService.synchronize.mockRejectedValue(mockError);

      await service.executeSyncJob();

      const calls = mockSyncLogRepository.save.mock.calls as Array<
        Array<SyncLog>
      >;
      const savedLog = calls[0][0];
      expect(savedLog.success).toBe(false);
      expect(savedLog.errorMessage).toBe('Connection timeout');
      expect(savedLog.completedAt).toBeInstanceOf(Date);
    });

    it('should populate sync log with result data on success', async () => {
      const mockDate = new Date('2025-01-01');
      const mockSyncResult = {
        success: true,
        totalFetched: 50,
        totalUpserted: 48,
        totalSkipped: 2,
        lastProductUpdatedAt: mockDate,
        duration: 3000,
        timestamp: new Date(),
      };

      const mockSyncLog = {
        startedAt: new Date(),
        success: false,
      };

      mockSyncLogRepository.create.mockReturnValue(mockSyncLog);
      mockContentfulService.synchronize.mockResolvedValue(mockSyncResult);

      await service.executeSyncJob();

      const calls = mockSyncLogRepository.save.mock.calls as Array<
        Array<SyncLog>
      >;
      const savedLog = calls[0][0];
      expect(savedLog.success).toBe(true);
      expect(savedLog.totalFetched).toBe(50);
      expect(savedLog.totalUpserted).toBe(48);
      expect(savedLog.totalSkipped).toBe(2);
      expect(savedLog.lastProductUpdatedAt).toBe(mockDate);
      expect(savedLog.errorMessage).toBeNull();
      expect(savedLog.completedAt).toBeInstanceOf(Date);
    });

    it('should always save sync log even if sync fails', async () => {
      mockSyncLogRepository.create.mockReturnValue({
        startedAt: new Date(),
        success: false,
      });
      mockContentfulService.synchronize.mockRejectedValue(
        new Error('Network error'),
      );

      await service.executeSyncJob();

      expect(mockSyncLogRepository.save).toHaveBeenCalledTimes(1);
    });
  });
});
