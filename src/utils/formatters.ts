import type { BrandSettings, PosOrder } from '../types';

export function formatCurrency(amount: number, currency = 'PKR'): string {
  const isWhole = Number.isInteger(amount);
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(amount);

  return `${currency} ${formattedNumber}`;
}

export function formatDate(
  isoDate: string,
  format: BrandSettings['dateFormat'] = 'DD/MM/YYYY',
): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  switch (format) {
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD/MM/YYYY':
    default:
      return `${day}/${month}/${year}`;
  }
}

export function generateNextOrderNumber(existingOrders: PosOrder[]): string {
  let maxSeq = 1000;
  for (const ord of existingOrders) {
    if (ord.orderNumber.startsWith('ORD-')) {
      const parsed = Number.parseInt(ord.orderNumber.slice(4), 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return `ORD-${maxSeq + 1}`;
}

export function generateNextTokenNumber(existingOrders: PosOrder[]): string {
  let maxToken = 40;
  for (const ord of existingOrders) {
    if (ord.tokenNumber.startsWith('T-')) {
      const parsed = Number.parseInt(ord.tokenNumber.slice(2), 10);
      if (!Number.isNaN(parsed) && parsed > maxToken) {
        maxToken = parsed;
      }
    }
  }
  return `T-${maxToken + 1}`;
}
