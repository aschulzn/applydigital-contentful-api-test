import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { DateRangeDto } from './dto/date-range.dto';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('jwt')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('deleted-products')
  @ApiOperation({ summary: 'Get percentage of deleted products' })
  @ApiResponse({
    status: 200,
    description: 'Returns deleted products percentage',
  })
  async getDeletedProductsPercentage() {
    return this.reportsService.getDeletedProductsPercentage();
  }

  @Get('non-deleted-products')
  @ApiOperation({
    summary: 'Get percentage of non-deleted products with filters',
  })
  @ApiQuery({
    name: 'withPrice',
    required: false,
    type: Boolean,
    description: 'Filter by products with or without price',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns non-deleted products percentage',
  })
  async getNonDeletedProductsReport(
    @Query('withPrice') withPrice?: string,
    @Query() dateRange?: DateRangeDto,
  ) {
    const withPriceBoolean =
      withPrice !== undefined ? withPrice === 'true' : undefined;
    return this.reportsService.getNonDeletedProductsReport(
      withPriceBoolean,
      dateRange,
    );
  }

  @Get('top-categories')
  @ApiOperation({ summary: 'Get top categories by product count' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of top categories to return',
    example: 5,
  })
  @ApiResponse({ status: 200, description: 'Returns top categories' })
  async getTopCategoriesReport(@Query('limit') limit?: number) {
    return this.reportsService.getTopCategoriesReport(limit || 5);
  }

  @Get('stock-analysis')
  @ApiOperation({ summary: 'Get comprehensive stock analysis report' })
  @ApiResponse({
    status: 200,
    description:
      'Returns stock analysis with levels (out of stock, low, medium, high) and statistics',
  })
  async getStockAnalysisReport() {
    return this.reportsService.getStockAnalysisReport();
  }
}
