import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/products.entity';
import { SyncLog } from './entities/sync-log.entity';
import { ContentfulItem } from './interfaces/contentful-item.interface';
import { ContentfulResponse } from './interfaces/contentful-response.interface';
import { HttpService } from '@nestjs/axios';
import { SyncResult } from './interfaces/sync-result.interface';

@Injectable()
export class ContentfulService {
  private readonly logger = new Logger(ContentfulService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(SyncLog)
    private readonly syncLogRepository: Repository<SyncLog>,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async synchronize(): Promise<SyncResult> {
    const lastSync = await this.getLastSuccessfulSync();

    const sinceDate = lastSync?.lastProductUpdatedAt?.toISOString();
    if (!sinceDate) {
      this.logger.log(`Starting sync - fetching all products`);
    } else {
      this.logger.log(
        `Starting sync - fetching products updated after ${sinceDate}`,
      );
    }

    return this.syncProducts(sinceDate);
  }

  /**
   * Sync unificado - misma lógica para full e incremental
   */
  private async syncProducts(sinceDate?: string): Promise<SyncResult> {
    const limit = 1000;
    let skip = 0;
    let totalFetched = 0;
    let totalUpserted = 0;
    let totalSkipped = 0;
    let lastProductUpdatedAt: Date | null = null;
    const startTime = Date.now();

    try {
      // Primera llamada para ver total
      const firstResponse = await this.fetchProducts(skip, limit, sinceDate);
      const totalProducts = firstResponse.total;

      if (totalProducts === 0) {
        this.logger.log('No products to sync');
        return {
          success: true,
          totalFetched: 0,
          totalUpserted: 0,
          totalSkipped: 0,
          lastProductUpdatedAt: new Date(),
          duration: Date.now() - startTime,
          timestamp: new Date(),
        };
      }

      this.logger.log(`Found ${totalProducts} products to sync`);

      let hasMore = true;
      while (hasMore) {
        const response =
          skip === 0
            ? firstResponse
            : await this.fetchProducts(skip, limit, sinceDate);

        if (response.items.length === 0) break;

        const result = await this.upsertProducts(response.items);
        totalFetched += response.items.length;
        totalUpserted += result.upserted;
        totalSkipped += result.skipped;

        if (skip === 0) {
          lastProductUpdatedAt = new Date();
        }

        this.logger.log(
          `Progress: ${totalFetched}/${totalProducts} ` +
            `(${((totalFetched / totalProducts) * 100).toFixed(1)}%)`,
        );

        skip += limit;
        hasMore = skip < totalProducts;
      }

      return {
        success: true,
        totalFetched,
        totalUpserted,
        totalSkipped,
        lastProductUpdatedAt,
        duration: Date.now() - startTime,
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error('Sync failed', error);
      throw error;
    }
  }

  private async fetchProducts(
    skip: number,
    limit: number,
    sinceDate?: string,
  ): Promise<ContentfulResponse> {
    const spaceId = this.configService.get<string>('CONTENTFUL_SPACE_ID');
    const environment = this.configService.get<string>(
      'CONTENTFUL_ENVIRONMENT',
    );
    const accessToken = this.configService.get<string>(
      'CONTENTFUL_ACCESS_TOKEN',
    );
    const contentType = this.configService.get<string>(
      'CONTENTFUL_CONTENT_TYPE',
    );

    const url = new URL(
      `https://cdn.contentful.com/spaces/${spaceId}/environments/${environment}/entries`,
    );

    url.searchParams.set('access_token', accessToken!);
    url.searchParams.set('content_type', contentType!);
    url.searchParams.set('limit', limit.toString());
    url.searchParams.set('skip', skip.toString());
    url.searchParams.set('order', '-sys.updatedAt');
    if (sinceDate) url.searchParams.set('sys.updatedAt[gt]', sinceDate);

    const { data } = await this.httpService.axiosRef.get<ContentfulResponse>(
      url.toString(),
    );
    return data;
  }

  private async upsertProducts(items: ContentfulItem[]) {
    let upserted = 0;
    let skipped = 0;

    for (const item of items) {
      try {
        const existing = await this.productRepository.findOne({
          where: { contentfulId: item.sys.id },
          select: ['id', 'deletedAt'],
        });

        if (existing?.deletedAt) {
          skipped++;
          continue;
        }

        await this.productRepository.upsert(
          {
            contentfulId: item.sys.id,
            sku: item.fields.sku,
            name: item.fields.name,
            brand: item.fields.brand,
            model: item.fields.model,
            category: item.fields.category,
            color: item.fields.color,
            price: item.fields.price,
            currency: item.fields.currency,
            stock: item.fields.stock,
            contentfulRevision: item.sys.revision,
            contentfulCreatedAt: new Date(item.sys.createdAt),
            contentfulUpdatedAt: new Date(item.sys.updatedAt),
          },
          { conflictPaths: ['contentfulId'] },
        );

        upserted++;
      } catch (error) {
        this.logger.error(`Failed to upsert product ${item.sys.id}`, error);
      }
    }

    return { upserted, skipped };
  }

  private async getLastSuccessfulSync(): Promise<SyncLog | null> {
    return await this.syncLogRepository.findOne({
      where: { success: true },
      order: { completedAt: 'DESC' },
    });
  }
}
