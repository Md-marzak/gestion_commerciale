// src/monthly-goal/monthly-goal.entity.ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class MonthlyGoal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  targetAmount: number;

  @Column({ type: 'date' })
  month: Date; // Premier jour du mois

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  actualSales?: number; // Ajouté pour stocker les ventes réelles
}