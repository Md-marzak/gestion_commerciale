// src/monthly-goal/monthly-goal.service.ts
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { MonthlyGoal } from './monthly-goal.entity';
import { SalesService } from 'src/sales/sales.service';

@Injectable()
export class MonthlyGoalService {
  constructor(
    @InjectRepository(MonthlyGoal)
    private readonly goalRepository: Repository<MonthlyGoal>,
    @Inject(forwardRef(() => SalesService))
    private readonly salesService: SalesService
  ) {}

  async createOrUpdateGoal(targetAmount: number, month: Date) {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    
    const existing = await this.goalRepository.findOne({ where: { month: firstDay } });
    
    if (existing) {
      existing.targetAmount = targetAmount;
      // Mettre à jour les ventes réelles lors de la modification
      existing.actualSales = await this.calculateMonthlySales(firstDay, lastDay);
      existing.isCompleted = existing.actualSales >= targetAmount;
      return this.goalRepository.save(existing);
    }

    const goal = this.goalRepository.create({
      targetAmount,
      month: firstDay,
      isCompleted: false,
      // Calculer les ventes réelles dès la création
      actualSales: await this.calculateMonthlySales(firstDay, lastDay)
    });
    return this.goalRepository.save(goal);
  }

  private async calculateMonthlySales(startDate: Date, endDate: Date): Promise<number> {
    return this.salesService.getMonthlySalesTotal(
      startDate.getFullYear(), 
      startDate.getMonth() + 1
    );
  }
  async getCurrentMonthGoal() {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const goal = await this.goalRepository.findOne({ where: { month: firstDay } });
    
    if (goal) {
      // Mettre à jour les ventes réelles à chaque récupération
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      goal.actualSales = await this.calculateMonthlySales(firstDay, lastDay);
      goal.isCompleted = goal.actualSales >= goal.targetAmount;
      await this.goalRepository.save(goal);
    }
    
    return goal;
  }

  async getGoalByMonth(year: number, month: number) {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const goal = await this.goalRepository.findOne({ where: { month: firstDay } });
    
    if (goal) {
      // Mettre à jour les ventes réelles à chaque récupération
      goal.actualSales = await this.calculateMonthlySales(firstDay, lastDay);
      goal.isCompleted = goal.actualSales >= goal.targetAmount;
      await this.goalRepository.save(goal);
    }
    
    return goal;
  }

  async updateGoalCompletion(month: Date, isCompleted: boolean) {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
    return this.goalRepository.update({ month: firstDay }, { isCompleted });
  }

  async updateAllGoalsSales() {
    const goals = await this.getAllGoals();
    
    for (const goal of goals) {
      const firstDay = goal.month;
      const lastDay = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0);
      
      goal.actualSales = await this.calculateMonthlySales(firstDay, lastDay);
      goal.isCompleted = goal.actualSales >= goal.targetAmount;
      await this.goalRepository.save(goal);
    }
    
    return goals;
  }

  async getAllGoals() {
    const goals = await this.goalRepository.find({
      order: { month: 'DESC' },
    });

    // Optionnel: mettre à jour les ventes pour tous les objectifs
    // await this.updateAllGoalsSales();
    
    return goals;
  }

  async findOne(id: number) {
    const goal = await this.goalRepository.findOne({ where: { id } });
    
    if (goal) {
      const firstDay = goal.month;
      const lastDay = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0);
      
      goal.actualSales = await this.calculateMonthlySales(firstDay, lastDay);
      goal.isCompleted = goal.actualSales >= goal.targetAmount;
      await this.goalRepository.save(goal);
    }
    
    return goal;
  }
}