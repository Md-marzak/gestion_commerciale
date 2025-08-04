import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { UsersModule } from 'src/users/users.module';
import { ClientModule } from '../client/client.module';
import { ProductModule } from '../product/product.module';
import { SalesModule } from '../sales/sales.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../product/product.entity';
import { Sale } from '../sales/sale.entity';
import {SaleItem} from '../sales/sale-item.entity'

@Module({
  imports: [
    UsersModule,
    ClientModule,
    ProductModule,
    SalesModule,
    TypeOrmModule.forFeature([Product, SaleItem, Sale]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
