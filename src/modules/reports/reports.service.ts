import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/products.entity';
import { DateRangeDto } from './dto/date-range.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getDeletedProductsPercentage() {
    const totalProducts = await this.productRepository.count();
    const deletedProducts = await this.productRepository.count({
      where: { deleted: true },
    });

    const percentage =
      totalProducts > 0 ? (deletedProducts / totalProducts) * 100 : 0;

    return {
      totalProducts,
      deletedProducts,
      percentage: parseFloat(percentage.toFixed(2)),
    };
  }

  async getNonDeletedProductsReport(
    withPrice?: boolean,
    dateRange?: DateRangeDto,
  ) {
    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .where('product.deleted = :deleted', { deleted: false });

    if (withPrice !== undefined) {
      if (withPrice) {
        queryBuilder.andWhere('product.price IS NOT NULL');
        queryBuilder.andWhere('product.price > 0');
      } else {
        queryBuilder.andWhere('(product.price IS NULL OR product.price = 0)');
      }
    }

    if (dateRange?.startDate && dateRange?.endDate) {
      queryBuilder.andWhere(
        'product.createdAt BETWEEN :startDate AND :endDate',
        {
          startDate: new Date(dateRange.startDate),
          endDate: new Date(dateRange.endDate),
        },
      );
    }

    const filteredCount = await queryBuilder.getCount();
    const totalNonDeleted = await this.productRepository.count({
      where: { deleted: false },
    });

    const percentage =
      totalNonDeleted > 0 ? (filteredCount / totalNonDeleted) * 100 : 0;

    return {
      totalNonDeletedProducts: totalNonDeleted,
      filteredProducts: filteredCount,
      percentage: parseFloat(percentage.toFixed(2)),
      filters: {
        withPrice,
        dateRange,
      },
    };
  }

  async getTopCategoriesReport(limit: number = 5) {
    const result = await this.productRepository
      .createQueryBuilder('product')
      .select('product.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .addSelect('AVG(product.price)', 'averagePrice')
      .where('product.deleted = :deleted', { deleted: false })
      .groupBy('product.category')
      .orderBy('count', 'DESC')
      .limit(limit)
      .getRawMany();

    return {
      title: `Top ${limit} Categories`,
      data: result.map(
        (item: { category: string; count: string; averagePrice: string }) => ({
          category: item.category,
          productCount: parseInt(item.count),
          averagePrice: parseFloat(parseFloat(item.averagePrice).toFixed(2)),
        }),
      ),
    };
  }

  async getStockAnalysisReport() {
    // Get all non-deleted products
    const products = await this.productRepository.find({
      where: { deleted: false },
      select: ['stock'],
    });

    const totalProducts = products.length;

    if (totalProducts === 0) {
      return {
        totalProducts: 0,
        stockAnalysis: {
          outOfStock: { count: 0, percentage: 0, range: '0' },
          lowStock: { count: 0, percentage: 0, range: '1-10' },
          mediumStock: { count: 0, percentage: 0, range: '11-50' },
          highStock: { count: 0, percentage: 0, range: '50+' },
        },
        stockStatistics: {
          totalStock: 0,
          averageStock: 0,
          minStock: 0,
          maxStock: 0,
        },
      };
    }

    // Calculate stock levels
    const outOfStock = products.filter((p) => p.stock === 0).length;
    const lowStock = products.filter(
      (p) => p.stock > 0 && p.stock <= 10,
    ).length;
    const mediumStock = products.filter(
      (p) => p.stock > 10 && p.stock <= 50,
    ).length;
    const highStock = products.filter((p) => p.stock > 50).length;

    // Calculate statistics
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const averageStock = totalStock / totalProducts;
    const minStock = Math.min(...products.map((p) => p.stock));
    const maxStock = Math.max(...products.map((p) => p.stock));

    return {
      totalProducts,
      stockAnalysis: {
        outOfStock: {
          count: outOfStock,
          percentage: parseFloat(
            ((outOfStock / totalProducts) * 100).toFixed(2),
          ),
          range: '0',
        },
        lowStock: {
          count: lowStock,
          percentage: parseFloat(((lowStock / totalProducts) * 100).toFixed(2)),
          range: '1-10',
        },
        mediumStock: {
          count: mediumStock,
          percentage: parseFloat(
            ((mediumStock / totalProducts) * 100).toFixed(2),
          ),
          range: '11-50',
        },
        highStock: {
          count: highStock,
          percentage: parseFloat(
            ((highStock / totalProducts) * 100).toFixed(2),
          ),
          range: '50+',
        },
      },
      stockStatistics: {
        totalStock,
        averageStock: parseFloat(averageStock.toFixed(2)),
        minStock,
        maxStock,
      },
    };
  }
}
