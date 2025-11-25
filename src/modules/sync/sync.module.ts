import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';
import { ContentfulService } from './contentful.service';
import { Product } from '../products/entities/products.entity';
import { SyncLog } from './entities/sync-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product, SyncLog]), HttpModule],
  controllers: [SyncController],
  providers: [SyncService, ContentfulService],
  exports: [ContentfulService],
})
export class SyncModule {}
