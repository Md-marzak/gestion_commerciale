// src/sales/payment.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Sale } from './sale.entity';

@Entity()
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Sale, (sale) => sale.payments)
  sale: Sale;

  @Column()
  amount: number;

  @Column()
  paymentMethod: string; // Ex : "Carte bancaire", "Espèces", etc.

  @Column()
  paymentDate: Date;
}
