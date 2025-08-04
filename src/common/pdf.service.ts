// src/common/pdf.service.ts

import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';


export class PdfService {
  async generateInvoicePdf(invoice, sale, filePath: string, id: number, amount: number) {
    const doc = new PDFDocument();

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(20).text(`Facture #${id}`);
    doc.moveDown();
    doc.text(`Client: ${sale.client.nom}`);
    doc.text(`Montant total TTC : ${amount} €`);
    doc.end();

    return new Promise<void>((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });
  }
}
