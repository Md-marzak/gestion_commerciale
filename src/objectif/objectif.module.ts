// src/objectif/objectif.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Objectif } from './objectif.entity';
import { ObjectifService } from './objectif.service';
import { ObjectifController } from './objectif.controller';
import { User } from '../users/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Objectif, User])],
  providers: [ObjectifService],
  controllers: [ObjectifController],
})
export class ObjectifModule {}
