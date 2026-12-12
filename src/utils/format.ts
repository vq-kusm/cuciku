import { LaundryStatus, Order } from '../types';

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  return 'Rp ' + rounded.toLocaleString('id-ID');
}

export function formatNumber(amount: number): string {
  return Math.round(amount).toLocaleString('id-ID');
}

export function formatQty(qty: number, unit: 'kg' | 'pcs'): string {
  const formatted = Number.isInteger(qty)
    ? qty.toString()
    : qty.toLocaleString('id-ID', { maximumFractionDigits: 2 });
  return `${formatted} ${unit}`;
}

export function formatTanggalJam(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatJam(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTanggalSingkat(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });
}

export function isSameDay(isoA: string, dateB: Date = new Date()): boolean {
  const a = new Date(isoA);
  return (
    a.getFullYear() === dateB.getFullYear() &&
    a.getMonth() === dateB.getMonth() &&
    a.getDate() === dateB.getDate()
  );
}

/**
 * Mengubah format nomor HP Indonesia (08xxx, +628xxx, 8xxx) menjadi 628xxx untuk link wa.me
 */
export function normalizePhoneToWA(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('0')) {
    return '62' + digits.slice(1);
  }
  if (digits.startsWith('8')) {
    return '62' + digits;
  }
  return digits;
}

export function getStatusLabel(status: LaundryStatus): string {
  switch (status) {
    case 'antrean':
      return 'Antrean';
    case 'dicuci':
      return 'Dicuci';
    case 'disetrika':
      return 'Disetrika';
    case 'siap_diambil':
      return 'Siap Diambil';
    case 'selesai':
      return 'Selesai';
  }
}

export function getNextStatus(status: LaundryStatus): LaundryStatus | null {
  switch (status) {
    case 'antrean':
      return 'dicuci';
    case 'dicuci':
      return 'disetrika';
    case 'disetrika':
      return 'siap_diambil';
    case 'siap_diambil':
      return 'selesai';
    case 'selesai':
      return null;
  }
}

export function getNextStatusButtonLabel(status: LaundryStatus): string | null {
  switch (status) {
    case 'antrean':
      return 'Mulai Cuci';
    case 'dicuci':
      return 'Lanjut Setrika';
    case 'disetrika':
      return 'Tandai Siap Diambil';
    case 'siap_diambil':
      return 'Serahkan & Selesai';
    case 'selesai':
      return null;
  }
}

export function buildReceiptWhatsAppUrl(
  order: Order,
  outletName: string,
  trackingUrl?: string
): string {
  const waPhone = normalizePhoneToWA(order.customerPhone);
  const remaining = Math.max(0, order.total - order.paidAmount);
  const statusBayarText =
    order.paymentStatus === 'lunas'
      ? 'LUNAS'
      : order.paymentStatus === 'dp'
        ? `DP (Kurang ${formatRupiah(remaining)})`
        : `BELUM LUNAS (${formatRupiah(remaining)})`;

  const itemsText = order.items
    .map(
      (item) =>
        `• ${item.serviceName} (${formatQty(item.qty, item.unit)}) : ${formatRupiah(item.subtotal)}`
    )
    .join('\n');

  const lines = [
    `*NOTA DIGITAL - ${outletName}*`,
    `No. Nota : *${order.id}*`,
    `Tanggal  : ${formatTanggalJam(order.createdAt)}`,
    `Pelanggan: ${order.customerName}`,
    `--------------------------------`,
    itemsText,
    order.rackNumber ? `Lokasi Rak: ${order.rackNumber}` : '',
    order.notes ? `Catatan   : ${order.notes}` : '',
    `--------------------------------`,
    `Total Tagihan : *${formatRupiah(order.total)}*`,
    `Sudah Dibayar : ${formatRupiah(order.paidAmount)} (${order.paymentMethod})`,
    `Sisa Tagihan  : *${formatRupiah(remaining)}*`,
    `Status Bayar  : *${statusBayarText}*`,
    `Est. Selesai  : ${formatTanggalJam(order.estimatedDoneAt)}`,
    trackingUrl ? `` : '',
    trackingUrl ? `Lacak progress cucian Anda di:\n${trackingUrl}` : '',
    ``,
    `Terima kasih telah mempercayakan cucian Anda kepada kami!`,
  ].filter((line, idx, arr) => {
    if (line !== '') return true;
    // Preserve intentional single blank lines, drop empty placeholders
    return idx > 0 && arr[idx - 1] !== '';
  });

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${waPhone}?text=${encoded}`;
}

export function buildReadyPickupWhatsAppUrl(order: Order, outletName: string): string {
  const waPhone = normalizePhoneToWA(order.customerPhone);
  const remaining = Math.max(0, order.total - order.paidAmount);
  const rackInfo = order.rackNumber ? ` di *${order.rackNumber}*` : '';
  const paymentLine =
    remaining > 0
      ? `Sisa tagihan yang perlu dilunasi: *${formatRupiah(remaining)}*.`
      : `Status pembayaran: *Sudah LUNAS*.`;

  const message = [
    `Halo Kak *${order.customerName}*,`,
    ``,
    `Kabar baik! Cucian Anda dengan No. Nota *${order.id}* di *${outletName}* sudah selesai dan *Siap Diambil*${rackInfo}.`,
    ``,
    paymentLine,
    ``,
    `Silakan diambil sesuai jam operasional outlet kami. Terima kasih!`,
  ].join('\n');

  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}
