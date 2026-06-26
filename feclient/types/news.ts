export interface NewsImage {
  url: string;
  publicId: string;
}

export interface NewsAuthor {
  _id: string;
  fullName: string;
  avatar?: string;
}

export interface NewsDto {
  _id: string;

  title: string;
  summary: string;
  content: string;

  thumbnail: NewsImage;

  listImages: NewsImage[];

  status: boolean;

  author: NewsAuthor | string;

  viewCount: number;

  createdAt: string;
  updatedAt: string;
}