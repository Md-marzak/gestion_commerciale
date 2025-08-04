import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Sale } from '../sales/sale.entity';

@Entity()
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column()
  adresse: string;

  @Column()
  telephone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  secteur: string;

  @Column({ nullable: true })
  numeroCongelateur: string;

 
  @OneToMany(() => Sale, (sale) => sale.client, {
    cascade: true, // Active la gestion en cascade
    onDelete: 'CASCADE', // Suppression en cascade (physique)
    orphanedRowAction: 'soft-delete', // Soft delete en cascade (si soft-delete activé)
  })
  sales: Sale[];
}

