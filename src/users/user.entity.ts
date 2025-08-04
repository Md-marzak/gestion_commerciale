// src/users/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Objectif } from '../objectif/objectif.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  Nomuser: string;

  @Column()
  Prenomuser: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: ['admin', 'vendeur', 'magasinier', 'caissier'],
    default: 'vendeur'
  })
  role: string;

  @OneToMany(() => Objectif, (objectif) => objectif.vendeur)
  objectifs: Objectif[];
  sales: any;
    deliveryNotes: any;
  
}
