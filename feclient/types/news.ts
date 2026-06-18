export interface NewsImage {
  url: string;
  publicId: string;
}

export interface NewsAuthor {
  _id: string;
  name: string;
}

export interface News {
  _id: string;
  title: string;
  summary: string;
  content: string;
  thumbnail: NewsImage;
  listImages: NewsImage[];
  status: boolean;
  author: NewsAuthor;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}
