import { Test, TestingModule } from '@nestjs/testing';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';

describe('SyncController', () => {
  let controller: SyncController;

  const mockSyncService = {
    executeSyncJob: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SyncController],
      providers: [
        {
          provide: SyncService,
          useValue: mockSyncService,
        },
      ],
    }).compile();

    controller = module.get<SyncController>(SyncController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('manualSync', () => {
    it('should call executeSyncJob and return result', async () => {
      const mockResult = {
        id: 'test-id',
        success: true,
        totalFetched: 100,
        totalUpserted: 95,
        totalSkipped: 5,
        startedAt: new Date(),
        completedAt: new Date(),
      };

      mockSyncService.executeSyncJob.mockResolvedValue(mockResult);

      const result = await controller.manualSync();

      expect(mockSyncService.executeSyncJob).toHaveBeenCalled();
      expect(result).toEqual(mockResult);
    });
  });
});
