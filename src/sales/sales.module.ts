import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';
import { Sale } from './sale.entity';
import { SaleItem } from './sale-item.entity';
import { Product } from '../product/product.entity';
import { Client } from '../client/client.entity';
import { Payment } from './payment.entity';
import { Invoice } from './invoice.entity';
import { CommonModule } from 'src/common/common.module';
import { User } from 'src/users/user.entity';
import { MonthlyGoalModule } from 'src/monthly-goal/monthly-goal.module';
import { BonLivraisonModule } from 'src/bon-livraison/bon-livraison.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sale,
      SaleItem,
      Client,
      Product,
      Payment,
      Invoice,
      User,]), // Ajout des entités
      CommonModule,
      BonLivraisonModule,
      forwardRef(() => MonthlyGoalModule),
      
    ],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [SalesService]
})
export class SalesModule {}
