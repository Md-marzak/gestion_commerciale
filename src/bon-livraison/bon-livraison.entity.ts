import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Sale } from '../sales/sale.entity';

@Entity()
export class BonLivraison {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  dateLivraison: Date;

  @Column({ default: true })
  estLivree: boolean;

  @ManyToOne(() => Sale, sale => sale.bonsLivraison)
  @JoinColumn({ name: 'sale_id' })
  sale: Sale;
}