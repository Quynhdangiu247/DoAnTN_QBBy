export interface ILogo {
  imageUrl: string;
  imagePublicId: string;
}

export interface ISocials {
  facebook?: string;
  tiktok?: string;
  instagram?: string;
}

export interface IOpeningHours {
  weekday?: string;
  weekend?: string;
}

export interface IContact {
  brand: string;
  logo: ILogo;
  email?: string;
  phone?: string;
  socials?: ISocials;
  openingHours?: IOpeningHours;
  mapEmbedUrl?: string;

  createdAt?: Date;
  updatedAt?: Date;
}