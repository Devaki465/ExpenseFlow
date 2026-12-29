import type { Transaction } from '../types/index.js';

function escapeCsvCell(value: string | number | undefined): string {
  const raw = value === undefined || value === null ? '' : String(value);

  // Guard against spreadsheet formula injection on string values.
  const safe =
    typeof value === 'string' && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;

  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }

  return safe;
}

export function serializeTransactionsCsv(transactions: Transaction[]): string {
  const header = ['Date', 'Title', 'Type', 'Category', 'Amount (INR)', 'Notes'].join(',');

  const rows = transactions.map((tx) =>
    [
      escapeCsvCell(tx.date),
      escapeCsvCell(tx.title),
      escapeCsvCell(tx.type),
      escapeCsvCell(tx.category),
      escapeCsvCell(tx.amount.toFixed(2)),
      escapeCsvCell(tx.notes ?? ''),
    ].join(',')
  );

  return [header, ...rows].join('\r\n') + '\r\n';
}
