// src/monthly-goal/monthly-goal.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MonthlyGoal } from './monthly-goal.entity';
import { MonthlyGoalService } from './monthly-goal.service';
import { MonthlyGoalController } from './monthly-goal.controller';
import { SalesModule } from '../sales/sales.module'; // Import nécessaire pour le SalesService
import { AuthModule } from '../auth/auth.module'; // Import nécessaire pour AdminGuard

@Module({
  imports: [
    TypeOrmModule.forFeature([MonthlyGoal]),
    forwardRef(() => SalesModule),// Importez le SalesModule pour utiliser SalesService
    AuthModule, // Importez le AuthModule pour utiliser AdminGuard
  ],
  providers: [MonthlyGoalService],
  controllers: [MonthlyGoalController],
  exports: [MonthlyGoalService], // Exportez le service si vous en avez besoin ailleurs
})
export class MonthlyGoalModule {}