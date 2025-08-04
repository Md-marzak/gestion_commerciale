// src/sales/sale.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from 'typeorm';
import { Client } from '../client/client.entity';
import { User } from '../users/user.entity';
import { SaleItem } from './sale-item.entity';
import { Invoice } from './invoice.entity';
import { Payment } from './payment.entity';
import { BonLivraison } from 'src/bon-livraison/bon-livraison.entity';

@Entity()
export class Sale {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Client, client => client.sales)
  client: Client;
  
  @OneToMany(() => SaleItem, saleItem => saleItem.sale, { cascade: true })
  items: SaleItem[];

  @OneToMany(() => Invoice, invoice => invoice.sale)
  invoices: Invoice[];

  @OneToMany(() => Payment, payment => payment.sale)
  payments: Payment[];

  @Column('decimal', { precision: 10, scale: 2 })
  totalTTC: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @OneToMany(() => BonLivraison, bonLivraison => bonLivraison.sale)
  bonsLivraison: BonLivraison[];
  
  @Column({ nullable: true })
  vendeurId: number;
}