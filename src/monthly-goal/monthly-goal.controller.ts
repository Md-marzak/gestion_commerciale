// src/monthly-goal/monthly-goal.controller.ts
import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { MonthlyGoalService } from './monthly-goal.service';
//import { AdminGuard } from '../auth/admin.guard';

@Controller('monthly-goals')
export class MonthlyGoalController {
  salesService: any;
  constructor(private readonly goalService: MonthlyGoalService) {}

  @Post()
//   @UseGuards(AdminGuard)
  async setMonthlyGoal(@Body() body: { targetAmount: number, month: string }) {
    const monthDate = new Date(body.month);
    return this.goalService.createOrUpdateGoal(body.targetAmount, monthDate);
  }
 


  @Get('current')
  async getCurrentMonthGoal() {
    return this.goalService.getCurrentMonthGoal();
  }

  @Get('progress')
  async getMonthlyProgress() {
    const now = new Date();
    const goal = await this.goalService.getCurrentMonthGoal();
    if (!goal) return { hasGoal: false };

    const totalSales = await this.salesService.getMonthlySales(
      now.getFullYear(), 
      now.getMonth() + 1
    );
    
    const isCompleted = totalSales >= goal.targetAmount;
    await this.goalService.updateGoalCompletion(now, isCompleted);

    return {
      hasGoal: true,
      isCompleted,
      targetAmount: goal.targetAmount,
      currentAmount: totalSales,
      month: now.toLocaleString('default', { month: 'long', year: 'numeric' })
    };
  }
  @Get()
  async getAllGoals() {
    return this.goalService.getAllGoals(); // à créer si elle n’existe pas
  }
}