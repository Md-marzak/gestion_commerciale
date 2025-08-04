// src/objectif/objectif.controller.ts
import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ObjectifService } from './objectif.service';
import { CreateObjectifDto } from './dto/create-objectif.dto';

@Controller('objectifs')
export class ObjectifController {
  constructor(private readonly objectifService: ObjectifService) {}

  @Post()
  create(@Body() dto: CreateObjectifDto) {
    return this.objectifService.create(dto);
  }

  @Get('vendeur/:id')
  getByVendeur(@Param('id') vendeurId: number) {
    return this.objectifService.findByVendeur(vendeurId);
  }

  @Get()
  getAll() {
    return this.objectifService.findAll();
  }
}
