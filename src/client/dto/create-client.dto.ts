// dto/create-client.dto.ts
export class CreateClientDto {
    nom: string;
    adresse: string;
    telephone: string;
    email?: string;
    secteur?: string;
    numeroCongelateur?: string;
  }
  