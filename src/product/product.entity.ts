// product.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Category } from '../category/entity';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  reference: string;

  @Column()
  designation: string;

  @Column('decimal', { precision: 10, scale: 2 })
  priceHT: number;

  @Column('decimal', { precision: 10, scale: 2 })
  priceTTC: number;

  @Column()
  quantity: number;

  @ManyToOne(() => Category, (category) => category.products, { eager: true })
  category: Category;

  // Optionnel : variantes (ex: couleur, taille)
  @Column({ nullable: true })
  variantColor: string;

  @Column({ nullable: true })
  variantSize: string;

  @Column({ default: 5 })
  seuilAlert: number;
}
