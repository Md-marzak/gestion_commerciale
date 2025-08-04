import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoryModule } from './category/category.module';
import { ProductModule } from './product/product.module';
import { ClientModule } from './client/client.module';
import { SalesModule } from './sales/sales.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ObjectifModule } from './objectif/objectif.module';
import { User } from './users/user.entity';
import { Sale } from './sales/sale.entity';
import { Client } from './client/client.entity';
import { Product } from './product/product.entity';
import { Invoice } from './sales/invoice.entity';
import { SalesController } from './sales/sales.controller';
import { SalesService } from './sales/sales.service';
import { SaleItem } from './sales/sale-item.entity';
import { Payment } from './sales/payment.entity';
import { CommonModule } from './common/common.module';
import { SessionRefreshMiddleware } from './auth/session-refresh.middleware';
import { MonthlyGoalModule } from './monthly-goal/monthly-goal.module';
import { BonLivraisonModule } from './bon-livraison/bon-livraison.module';




@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // rend disponible partout
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST') as string,
        port: parseInt(configService.get<string>('DB_PORT') as string, 10),
        username: configService.get<string>('DB_USERNAME') as string,
        password: configService.get<string>('DB_PASSWORD') as string,
        database: configService.get<string>('DB_NAME') as string,        
        entities: [__dirname + '/**/*.entity.{ts,js}'],
        synchronize: false, // Change this to false
        migrationsRun: true, // ❗ à désactiver en production
        autoLoadEntities: true,
        // synchronize: true, // En développement seulement
        //namingStrategy: new SnakeNamingStrategy(),
      }),
    }),
    AuthModule,
    UsersModule,
    CategoryModule,
    ProductModule,
    ClientModule,
    SalesModule,
    DashboardModule,
    CommonModule,
    ObjectifModule,
    TypeOrmModule.forFeature([User, Sale, Client, Product,Invoice,SaleItem,Payment]),
    MonthlyGoalModule,
    BonLivraisonModule
    
  ],
  controllers: [SalesController], // Le contrôleur doit être déclaré ici
  providers: [SalesService],
})

  export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
      consumer
        .apply(SessionRefreshMiddleware)
        .forRoutes('*'); // Appliqué à toutes les routes
    }
  }

