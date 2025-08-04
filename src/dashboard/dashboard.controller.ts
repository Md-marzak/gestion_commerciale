import { Controller, Get,Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  async getStats() {
    return this.dashboardService.getStats();
  }
  @Get('low-stock')
  async getLowStockProducts(@Query('threshold') threshold?: number) {
    return this.dashboardService.getLowStockProducts(threshold);
  }
  @Get('rapport-produits-vendus')
  async getSalesReport() {
    return await this.dashboardService.getSalesReport();
  }

  @Get('recent-sales')
  async getRecentSales(@Query('limit') limit = 10) {
    return await this.dashboardService.getRecentSales(Number(limit));
  }

}
