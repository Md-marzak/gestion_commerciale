import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Product } from '../product/product.entity';
import { Sale } from './sale.entity';

@Entity()
export class SaleItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Sale, (sale) => sale.items, { onDelete: 'CASCADE' })
    sale: Sale;

    @ManyToOne(() => Product, { eager: true })
    product: Product;

  @Column()
  quantity: number;

  @Column('float')
  priceTTC: number;

  @Column('float')
  total: number; // quantity * priceTTC
}
