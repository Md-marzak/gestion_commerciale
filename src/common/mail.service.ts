// src/common/mail.service.ts
import { Injectable } from '@nestjs/common';
//import nodemailer from 'nodemailer';
import * as nodemailer from 'nodemailer';


@Injectable()
export class MailService {
    private transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port:+(process.env.MAIL_PORT ?? 587),
        secure: false,
        auth: {
          user: process.env.MAIL_USER,
          pass: process.env.MAIL_PASS,
        },
      });
    
      async sendInvoice(invoiceId: number, recipient: string) {
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: recipient,
          subject: `Facture #${invoiceId}`,
          text: `Veuillez trouver votre facture #${invoiceId} en pièce jointe.`,
          attachments: [
            {
              filename: `invoice-${invoiceId}.pdf`,
              path: `invoices/invoice-${invoiceId}.pdf`,
            },
          ],
        };
    
        await this.transporter.sendMail(mailOptions);
      }
  async sendInvoiceWithPdf(invoiceId: number, clientEmail: string, pdfPath: string) {
    const mailOptions = {
      from:process.env.EMAIL_USER ,
      to: clientEmail,
      subject: 'Votre facture de vente',
      text: `Veuillez trouver ci-joint la facture n°${invoiceId}.`,
      attachments: [
        {
          filename: `facture-${invoiceId}.pdf`,
          path: pdfPath,
        },
      ],
    };
  
    await this.transporter.sendMail(mailOptions);
  }
  
}
