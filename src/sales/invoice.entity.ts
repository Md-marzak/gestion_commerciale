// src/invoice/invoice.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Sale } from '../sales/sale.entity';

@Entity()
export class Invoice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  invoiceDate: Date;

  @Column('decimal')
  totalAmount: number;

  @Column()
  paymentMethod: string;

  @ManyToOne(() => Sale, (sale) => sale.invoices)
  sale: Sale;

  // @Column()
  // issuedBy: number; // ID du vendeur
}
