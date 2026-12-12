export type TabId = 'kasir' | 'pesanan' | 'laporan' | 'pengaturan';

export type ServiceUnit = 'kg' | 'pcs';

export type LaundryStatus =
  | 'antrean'
  | 'dicuci'
  | 'disetrika'
  | 'siap_diambil'
  | 'selesai';

export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer';

export type PaymentStatus = 'lunas' | 'dp' | 'belum_lunas';

export interface Outlet {
  id: string;
  name: string;
  shortName: string;
  address: string;
  phone: string;
}

export interface ServicePreset {
  id: string;
  name: string;
  price: number;
  unit: ServiceUnit;
  estimatedHours: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  lastOrderAt: string;
}

export interface OrderItem {
  serviceId: string;
  serviceName: string;
  price: number;
  unit: ServiceUnit;
  qty: number;
  subtotal: number;
}

export interface PaymentEntry {
  amount: number;
  method: PaymentMethod;
  paidAt: string;
}

export interface Order {
  id: string;
  outletId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  rackNumber: string;
  notes: string;
  total: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  payments: PaymentEntry[];
  laundryStatus: LaundryStatus;
  createdAt: string;
  estimatedDoneAt: string;
}

export interface Expense {
  id: string;
  outletId: string;
  title: string;
  amount: number;
  createdAt: string;
}

export type ActivityType =
  | 'pembatalan'
  | 'pelunasan'
  | 'ubah_harga'
  | 'pengeluaran'
  | 'ubah_pin'
  | 'status';

export interface ActivityLog {
  id: string;
  outletId: string;
  outletName: string;
  type: ActivityType;
  title: string;
  detail: string;
  actor: 'Kasir' | 'Owner';
  createdAt: string;
}

export interface AppState {
  outlets: Outlet[];
  activeOutletId: string;
  services: ServicePreset[];
  customers: Customer[];
  orders: Order[];
  expenses: Expense[];
  logs: ActivityLog[];
  ownerPin: string;
  nextNotaSeq: number;
}
