export interface Table {
  _id: string;
  tableNumber: string;
  slug: string;
  status: string;
  capacity: number;
  qrCodeUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}