// src/common/common.module.ts
import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { PdfService } from './pdf.service';

@Module({
  providers: [MailService, PdfService],
  exports: [MailService, PdfService], // important
})
export class CommonModule {}
