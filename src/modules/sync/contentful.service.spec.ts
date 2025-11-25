import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { HttpService } from '@nestjs/axios';
import { ContentfulService } from './contentful.service';
import { Product } from '../products/entities/products.entity';
import { SyncLog } from './entities/sync-log.entity';

describe('ContentfulService', () => {
  let service: ContentfulService;

  const mockProductRepository = {
    findOne: jest.fn(),
    upsert: jest.fn(),
  };

  const mockSyncLogRepository = {
    findOne: jest.fn(),
  };

  const mockHttpService = {
    axiosRef: {
      get: jest.fn(),
    },
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config: Record<string, string> = {
        CONTENTFUL_SPACE_ID: 'test-space-id',
        CONTENTFUL_ENVIRONMENT: 'master',
        CONTENTFUL_ACCESS_TOKEN: 'test-access-token',
        CONTENTFUL_CONTENT_TYPE: 'product',
      };
      return config[key];
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContentfulService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
        {
          provide: getRepositoryToken(SyncLog),
          useValue: mockSyncLogRepository,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<ContentfulService>(ContentfulService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('synchronize', () => {
    it('should perform full sync when no previous sync exists', async () => {
      mockSyncLogRepository.findOne.mockResolvedValue(null);

      const mockContentfulResponse = {
        sys: { type: 'Array' },
        total: 2,
        skip: 0,
        limit: 1000,
        items: [
          {
            sys: {
              id: 'product1',
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-01-01T00:00:00Z',
              revision: 1,
            },
            fields: {
              sku: 1001,
              name: 'Test Product 1',
              brand: 'TestBrand',
              model: 'TM001',
              category: 'Electronics',
              color: 'Black',
              price: 99.99,
              currency: 'USD',
              stock: 50,
            },
          },
          {
            sys: {
              id: 'product2',
              createdAt: '2025-01-02T00:00:00Z',
              updatedAt: '2025-01-02T00:00:00Z',
              revision: 1,
            },
            fields: {
              sku: 1002,
              name: 'Test Product 2',
              brand: 'TestBrand',
              model: 'TM002',
              category: 'Electronics',
              color: 'White',
              price: 149.99,
              currency: 'USD',
              stock: 30,
            },
          },
        ],
      };

      mockHttpService.axiosRef.get.mockResolvedValue({
        data: mockContentfulResponse,
      });
      mockProductRepository.findOne.mockResolvedValue(null);
      mockProductRepository.upsert.mockResolvedValue({});

      const result = await service.synchronize();

      expect(mockSyncLogRepository.findOne).toHaveBeenCalled();
      expect(mockHttpService.axiosRef.get).toHaveBeenCalled();
      expect(mockProductRepository.upsert).toHaveBeenCalledTimes(2);
      expect(result.success).toBe(true);
      expect(result.totalFetched).toBe(2);
      expect(result.totalUpserted).toBe(2);
      expect(result.totalSkipped).toBe(0);
    });

    it('should perform incremental sync when previous sync exists', async () => {
      const lastSyncDate = new Date('2025-01-01T00:00:00Z');
      mockSyncLogRepository.findOne.mockResolvedValue({
        id: 'sync-1',
        success: true,
        lastProductUpdatedAt: lastSyncDate,
      });

      const mockContentfulResponse = {
        sys: { type: 'Array' },
        total: 1,
        skip: 0,
        limit: 1000,
        items: [
          {
            sys: {
              id: 'product3',
              createdAt: '2025-01-02T00:00:00Z',
              updatedAt: '2025-01-02T00:00:00Z',
              revision: 1,
            },
            fields: {
              sku: 1003,
              name: 'New Product',
              brand: 'NewBrand',
              model: 'NM001',
              category: 'Accessories',
              color: 'Blue',
              price: 29.99,
              currency: 'USD',
              stock: 100,
            },
          },
        ],
      };

      mockHttpService.axiosRef.get.mockResolvedValue({
        data: mockContentfulResponse,
      });
      mockProductRepository.findOne.mockResolvedValue(null);
      mockProductRepository.upsert.mockResolvedValue({});

      const result = await service.synchronize();

      expect(mockHttpService.axiosRef.get).toHaveBeenCalled();
      const calls = mockHttpService.axiosRef.get.mock.calls as Array<
        Array<string>
      >;
      const getCall = calls[0][0];
      // URL encoding converts [ to %5B and ] to %5D
      expect(getCall).toMatch(/sys\.updatedAt(\[gt\]|%5Bgt%5D)/);
      expect(result.totalFetched).toBe(1);
      expect(result.totalUpserted).toBe(1);
    });

    it('should skip products that are soft-deleted locally', async () => {
      mockSyncLogRepository.findOne.mockResolvedValue(null);

      const mockContentfulResponse = {
        sys: { type: 'Array' },
        total: 2,
        skip: 0,
        limit: 1000,
        items: [
          {
            sys: {
              id: 'product1',
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-01-01T00:00:00Z',
              revision: 1,
            },
            fields: {
              sku: 1001,
              name: 'Product 1',
              brand: 'Brand',
              model: 'M001',
              category: 'Cat',
              color: 'Red',
              price: 10,
              currency: 'USD',
              stock: 10,
            },
          },
          {
            sys: {
              id: 'product2',
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-01-01T00:00:00Z',
              revision: 1,
            },
            fields: {
              sku: 1002,
              name: 'Product 2',
              brand: 'Brand',
              model: 'M002',
              category: 'Cat',
              color: 'Blue',
              price: 20,
              currency: 'USD',
              stock: 5,
            },
          },
        ],
      };

      mockHttpService.axiosRef.get.mockResolvedValue({
        data: mockContentfulResponse,
      });

      mockProductRepository.findOne
        .mockResolvedValueOnce({
          id: 'local-id-1',
          deletedAt: new Date(),
        })
        .mockResolvedValueOnce(null);

      mockProductRepository.upsert.mockResolvedValue({});

      const result = await service.synchronize();

      expect(mockProductRepository.upsert).toHaveBeenCalledTimes(1);
      expect(result.totalSkipped).toBe(1);
      expect(result.totalUpserted).toBe(1);
    });

    it('should return success false and handle empty response', async () => {
      mockSyncLogRepository.findOne.mockResolvedValue(null);

      const mockContentfulResponse = {
        sys: { type: 'Array' },
        total: 0,
        skip: 0,
        limit: 1000,
        items: [],
      };

      mockHttpService.axiosRef.get.mockResolvedValue({
        data: mockContentfulResponse,
      });

      const result = await service.synchronize();

      expect(result.success).toBe(true);
      expect(result.totalFetched).toBe(0);
      expect(result.totalUpserted).toBe(0);
      expect(result.totalSkipped).toBe(0);
      expect(result.lastProductUpdatedAt).toBeInstanceOf(Date);
    });

    it('should handle pagination correctly for large datasets', async () => {
      mockSyncLogRepository.findOne.mockResolvedValue(null);

      const firstResponse = {
        sys: { type: 'Array' },
        total: 1500,
        skip: 0,
        limit: 1000,
        items: Array.from({ length: 1000 }, (_, i) => ({
          sys: {
            id: `product${i}`,
            createdAt: '2025-01-01T00:00:00Z',
            updatedAt: '2025-01-01T00:00:00Z',
            revision: 1,
          },
          fields: {
            sku: 1000 + i,
            name: `Product ${i}`,
            brand: 'Brand',
            model: `M${i}`,
            category: 'Category',
            color: 'Color',
            price: 10 + i,
            currency: 'USD',
            stock: 10,
          },
        })),
      };

      const secondResponse = {
        sys: { type: 'Array' },
        total: 1500,
        skip: 1000,
        limit: 1000,
        items: Array.from({ length: 500 }, (_, i) => ({
          sys: {
            id: `product${1000 + i}`,
            createdAt: '2025-01-01T00:00:00Z',
            updatedAt: '2025-01-01T00:00:00Z',
            revision: 1,
          },
          fields: {
            sku: 2000 + i,
            name: `Product ${1000 + i}`,
            brand: 'Brand',
            model: `M${1000 + i}`,
            category: 'Category',
            color: 'Color',
            price: 10 + i,
            currency: 'USD',
            stock: 10,
          },
        })),
      };

      mockHttpService.axiosRef.get
        .mockResolvedValueOnce({ data: firstResponse })
        .mockResolvedValueOnce({ data: secondResponse });

      mockProductRepository.findOne.mockResolvedValue(null);
      mockProductRepository.upsert.mockResolvedValue({});

      const result = await service.synchronize();

      expect(mockHttpService.axiosRef.get).toHaveBeenCalledTimes(2);
      expect(result.totalFetched).toBe(1500);
      expect(result.totalUpserted).toBe(1500);
    });

    it('should throw error when Contentful API fails', async () => {
      mockSyncLogRepository.findOne.mockResolvedValue(null);
      mockHttpService.axiosRef.get.mockRejectedValue(
        new Error('API connection failed'),
      );

      await expect(service.synchronize()).rejects.toThrow(
        'API connection failed',
      );
    });
  });
});
