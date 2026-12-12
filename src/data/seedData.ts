import { AppState } from '../types';

export function createInitialSeedData(): AppState {
  const now = new Date();

  const hoursAgo = (hours: number) =>
    new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();

  const hoursFromNow = (hours: number) =>
    new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString();

  const outlets = [
    {
      id: 'outlet-1',
      name: 'Outlet 1 - Pusat',
      shortName: 'Pusat',
      address: 'Jl. Merdeka No. 45, Jakarta Pusat',
      phone: '081122334455',
    },
    {
      id: 'outlet-2',
      name: 'Outlet 2 - Cabang',
      shortName: 'Cabang',
      address: 'Jl. Kemang Raya No. 18, Jakarta Selatan',
      phone: '081199887766',
    },
  ];

  const services = [
    {
      id: 'srv-1',
      name: 'Cuci Komplit Reguler',
      price: 7000,
      unit: 'kg' as const,
      estimatedHours: 48,
    },
    {
      id: 'srv-2',
      name: 'Cuci Express 6 Jam',
      price: 12000,
      unit: 'kg' as const,
      estimatedHours: 6,
    },
    {
      id: 'srv-3',
      name: 'Setrika Saja',
      price: 5000,
      unit: 'kg' as const,
      estimatedHours: 24,
    },
    {
      id: 'srv-4',
      name: 'Bedcover Besar',
      price: 25000,
      unit: 'pcs' as const,
      estimatedHours: 48,
    },
  ];

  const customers = [
    {
      id: 'cust-1',
      name: 'Ibu Sari Wulandari',
      phone: '081234567890',
      lastOrderAt: hoursAgo(2),
    },
    {
      id: 'cust-2',
      name: 'Bapak Hendra Wijaya',
      phone: '085611223344',
      lastOrderAt: hoursAgo(3),
    },
    {
      id: 'cust-3',
      name: 'Rina Kusuma',
      phone: '081398765432',
      lastOrderAt: hoursAgo(5),
    },
    {
      id: 'cust-4',
      name: 'Dimas Pratama',
      phone: '087844556677',
      lastOrderAt: hoursAgo(20),
    },
    {
      id: 'cust-5',
      name: 'Ibu Maya Putri',
      phone: '082177889900',
      lastOrderAt: hoursAgo(1.5),
    },
    {
      id: 'cust-6',
      name: 'Andi Saputra',
      phone: '081933445566',
      lastOrderAt: hoursAgo(4),
    },
  ];

  const orders = [
    {
      id: 'LDR-1001',
      outletId: 'outlet-1',
      customerId: 'cust-1',
      customerName: 'Ibu Sari Wulandari',
      customerPhone: '081234567890',
      items: [
        {
          serviceId: 'srv-1',
          serviceName: 'Cuci Komplit Reguler',
          price: 7000,
          unit: 'kg' as const,
          qty: 4.5,
          subtotal: 31500,
        },
      ],
      rackNumber: 'Rak A-1',
      notes: 'Pisah baju putih dan baju luntur',
      total: 31500,
      paidAmount: 31500,
      paymentMethod: 'QRIS' as const,
      paymentStatus: 'lunas' as const,
      payments: [
        {
          amount: 31500,
          method: 'QRIS' as const,
          paidAt: hoursAgo(2),
        },
      ],
      laundryStatus: 'siap_diambil' as const,
      createdAt: hoursAgo(2),
      estimatedDoneAt: hoursFromNow(46),
    },
    {
      id: 'LDR-1002',
      outletId: 'outlet-1',
      customerId: 'cust-2',
      customerName: 'Bapak Hendra Wijaya',
      customerPhone: '085611223344',
      items: [
        {
          serviceId: 'srv-2',
          serviceName: 'Cuci Express 6 Jam',
          price: 12000,
          unit: 'kg' as const,
          qty: 3,
          subtotal: 36000,
        },
      ],
      rackNumber: 'Rak B-2',
      notes: 'Butuh cepat jam 4 sore',
      total: 36000,
      paidAmount: 20000,
      paymentMethod: 'Tunai' as const,
      paymentStatus: 'dp' as const,
      payments: [
        {
          amount: 20000,
          method: 'Tunai' as const,
          paidAt: hoursAgo(3),
        },
      ],
      laundryStatus: 'siap_diambil' as const,
      createdAt: hoursAgo(3),
      estimatedDoneAt: hoursFromNow(3),
    },
    {
      id: 'LDR-1003',
      outletId: 'outlet-1',
      customerId: 'cust-3',
      customerName: 'Rina Kusuma',
      customerPhone: '081398765432',
      items: [
        {
          serviceId: 'srv-4',
          serviceName: 'Bedcover Besar',
          price: 25000,
          unit: 'pcs' as const,
          qty: 2,
          subtotal: 50000,
        },
      ],
      rackNumber: 'Rak C-1',
      notes: 'Pakai pewangi lavender',
      total: 50000,
      paidAmount: 0,
      paymentMethod: 'Tunai' as const,
      paymentStatus: 'belum_lunas' as const,
      payments: [],
      laundryStatus: 'dicuci' as const,
      createdAt: hoursAgo(5),
      estimatedDoneAt: hoursFromNow(43),
    },
    {
      id: 'LDR-1004',
      outletId: 'outlet-1',
      customerId: 'cust-4',
      customerName: 'Dimas Pratama',
      customerPhone: '087844556677',
      items: [
        {
          serviceId: 'srv-3',
          serviceName: 'Setrika Saja',
          price: 5000,
          unit: 'kg' as const,
          qty: 5.5,
          subtotal: 27500,
        },
      ],
      rackNumber: 'Rak A-4',
      notes: 'Kemeja kerja gantung hanger',
      total: 27500,
      paidAmount: 27500,
      paymentMethod: 'Transfer' as const,
      paymentStatus: 'lunas' as const,
      payments: [
        {
          amount: 27500,
          method: 'Transfer' as const,
          paidAt: hoursAgo(1),
        },
      ],
      laundryStatus: 'selesai' as const,
      createdAt: hoursAgo(20),
      estimatedDoneAt: hoursAgo(2),
    },
    {
      id: 'LDR-1005',
      outletId: 'outlet-2',
      customerId: 'cust-5',
      customerName: 'Ibu Maya Putri',
      customerPhone: '082177889900',
      items: [
        {
          serviceId: 'srv-1',
          serviceName: 'Cuci Komplit Reguler',
          price: 7000,
          unit: 'kg' as const,
          qty: 6,
          subtotal: 42000,
        },
      ],
      rackNumber: 'Rak A-2',
      notes: '',
      total: 42000,
      paidAmount: 0,
      paymentMethod: 'Tunai' as const,
      paymentStatus: 'belum_lunas' as const,
      payments: [],
      laundryStatus: 'antrean' as const,
      createdAt: hoursAgo(1.5),
      estimatedDoneAt: hoursFromNow(46.5),
    },
    {
      id: 'LDR-1006',
      outletId: 'outlet-2',
      customerId: 'cust-6',
      customerName: 'Andi Saputra',
      customerPhone: '081933445566',
      items: [
        {
          serviceId: 'srv-2',
          serviceName: 'Cuci Express 6 Jam',
          price: 12000,
          unit: 'kg' as const,
          qty: 2.5,
          subtotal: 30000,
        },
      ],
      rackNumber: 'Rak B-1',
      notes: 'Lipat rapi untuk koper',
      total: 30000,
      paidAmount: 30000,
      paymentMethod: 'QRIS' as const,
      paymentStatus: 'lunas' as const,
      payments: [
        {
          amount: 30000,
          method: 'QRIS' as const,
          paidAt: hoursAgo(4),
        },
      ],
      laundryStatus: 'siap_diambil' as const,
      createdAt: hoursAgo(4),
      estimatedDoneAt: hoursFromNow(2),
    },
  ];

  const expenses = [
    {
      id: 'exp-1',
      outletId: 'outlet-1',
      title: 'Beli Deterjen Cair 5L & Pelembut',
      amount: 45000,
      createdAt: hoursAgo(4),
    },
    {
      id: 'exp-2',
      outletId: 'outlet-1',
      title: 'Isi Ulang Gas LPG 12kg (Mesin Pengering)',
      amount: 22000,
      createdAt: hoursAgo(2.5),
    },
    {
      id: 'exp-3',
      outletId: 'outlet-2',
      title: 'Plastik Packing & Lakban',
      amount: 18000,
      createdAt: hoursAgo(3),
    },
  ];

  const logs = [
    {
      id: 'log-1',
      outletId: 'outlet-1',
      outletName: 'Outlet 1 - Pusat',
      type: 'pelunasan' as const,
      title: 'Pelunasan Transaksi',
      detail: 'Nota LDR-1004 (Dimas Pratama) dilunasi Rp 27.500 via Transfer',
      actor: 'Kasir' as const,
      createdAt: hoursAgo(1),
    },
    {
      id: 'log-2',
      outletId: 'outlet-1',
      outletName: 'Outlet 1 - Pusat',
      type: 'pengeluaran' as const,
      title: 'Catat Pengeluaran',
      detail: 'Isi Ulang Gas LPG 12kg (Mesin Pengering) sebesar Rp 22.000',
      actor: 'Owner' as const,
      createdAt: hoursAgo(2.5),
    },
    {
      id: 'log-3',
      outletId: 'outlet-2',
      outletName: 'Outlet 2 - Cabang',
      type: 'ubah_harga' as const,
      title: 'Penyesuaian Layanan',
      detail: 'Verifikasi tarif preset Cuci Express 6 Jam Rp 12.000/kg aktif di cabang',
      actor: 'Owner' as const,
      createdAt: hoursAgo(5),
    },
  ];

  return {
    outlets,
    activeOutletId: 'outlet-1',
    services,
    customers,
    orders,
    expenses,
    logs,
    ownerPin: '1234',
    nextNotaSeq: 1007,
  };
}
