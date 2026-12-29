import type {
  BookQuotationData,
  CostingRow,
  CostingSection,
  InvoiceAdjustments,
  LineItem,
  ReceiptData,
} from '../types/billing';

export function formatGhc(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const isNegative = safe < 0;
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return isNegative ? `-GH¢ ${formatted}` : `GH¢ ${formatted}`;
}

export function formatPlainNumber(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const mIndex = parseInt(month, 10) - 1;
  if (Number.isNaN(mIndex) || mIndex < 0 || mIndex > 11) return isoDate;
  return `${day} ${monthNames[mIndex]} ${year}`;
}

export function safeNum(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function calcCostingRow(
  row: Pick<CostingRow, 'qty' | 'unitPrice'>,
  copies: number
): { amount: number; perCopy: number } {
  const amount = safeNum(row.qty) * safeNum(row.unitPrice);
  const perCopy = copies > 0 ? amount / copies : 0;
  return { amount, perCopy };
}

export function calcEstimateTotals(
  sections: CostingSection[],
  copies: number
): {
  sectionTotals: Record<string, { amount: number; perCopy: number }>;
  totalAmount: number;
  unitCost: number;
} {
  const sectionTotals: Record<string, { amount: number; perCopy: number }> = {};
  let totalAmount = 0;

  for (const section of sections) {
    let secSum = 0;
    for (const row of section.rows) {
      secSum += safeNum(row.qty) * safeNum(row.unitPrice);
    }
    sectionTotals[section.id] = {
      amount: secSum,
      perCopy: copies > 0 ? secSum / copies : 0,
    };
    totalAmount += secSum;
  }

  const unitCost = copies > 0 ? totalAmount / copies : 0;
  return { sectionTotals, totalAmount, unitCost };
}

export function calcInvoiceTotals(
  mainItems: LineItem[],
  adjustments: InvoiceAdjustments,
  otherItems: LineItem[]
): {
  mainSubtotal: number;
  discountAmount: number;
  mainTotal: number;
  othersSubtotal: number;
  grandTotal: number;
} {
  const mainSubtotal = mainItems.reduce(
    (sum, item) => sum + safeNum(item.quantity) * safeNum(item.unitPrice),
    0
  );
  const discountRate = Math.max(0, safeNum(adjustments.discountPercent)) / 100;
  const discountAmount = mainSubtotal * discountRate;
  const transport = safeNum(adjustments.transport);
  const otherAdd = safeNum(adjustments.otherAdd);
  const payments = safeNum(adjustments.payments);

  const mainTotal = mainSubtotal + transport + otherAdd - (discountAmount + payments);

  const othersSubtotal = otherItems.reduce(
    (sum, item) => sum + safeNum(item.quantity) * safeNum(item.unitPrice),
    0
  );

  const grandTotal = mainTotal + othersSubtotal;

  return {
    mainSubtotal,
    discountAmount,
    mainTotal,
    othersSubtotal,
    grandTotal,
  };
}

export type BindingTierKey = 'upTo100' | 'from100To300' | 'above300';

export function resolveBindingTier(totalPages: number): BindingTierKey {
  if (totalPages <= 100) return 'upTo100';
  if (totalPages < 300) return 'from100To300';
  return 'above300';
}

export interface BookCostRowComputed {
  key: string;
  description: string;
  qty: number;
  unitPrice: number;
  amount: number;
  active: boolean;
}

export function calcBookQuotation(book: BookQuotationData): {
  bwQty: number;
  rawBwQty: number;
  isPageOverflow: boolean;
  recommendedTier: BindingTierKey;
  activeTier: BindingTierKey;
  rows: BookCostRowComputed[];
  extrasSubtotal: number;
  unitCost: number;
  totalQuotation: number;
} {
  const totalPages = Math.max(0, safeNum(book.totalPages));
  const greyQty = Math.max(0, safeNum(book.greyscalePages));
  const colourQty = Math.max(0, safeNum(book.colouredPages));
  const rawBwQty = totalPages - (greyQty + colourQty);
  const isPageOverflow = rawBwQty < 0;
  const bwQty = Math.max(0, rawBwQty);

  const recommendedTier = resolveBindingTier(totalPages);
  const activeTier = book.useAutoBindingTier ? recommendedTier : book.selectedBindingTier;

  const rows: BookCostRowComputed[] = [
    {
      key: 'bwPage',
      description: 'Black on White Pages',
      qty: bwQty,
      unitPrice: safeNum(book.rates.bwPage),
      amount: bwQty * safeNum(book.rates.bwPage),
      active: true,
    },
    {
      key: 'greyscalePage',
      description: 'Greyscale Pages',
      qty: greyQty,
      unitPrice: safeNum(book.rates.greyscalePage),
      amount: greyQty * safeNum(book.rates.greyscalePage),
      active: true,
    },
    {
      key: 'colouredPage',
      description: 'Coloured Pages',
      qty: colourQty,
      unitPrice: safeNum(book.rates.colouredPage),
      amount: colourQty * safeNum(book.rates.colouredPage),
      active: true,
    },
    {
      key: 'cover',
      description: 'Cover',
      qty: Math.max(0, safeNum(book.coverQty)),
      unitPrice: safeNum(book.rates.cover),
      amount: Math.max(0, safeNum(book.coverQty)) * safeNum(book.rates.cover),
      active: true,
    },
    {
      key: 'bindingUpTo100',
      description: 'Collating/Binding/Trimming (Up to 100 pages)',
      qty: activeTier === 'upTo100' && totalPages > 0 ? 1 : 0,
      unitPrice: safeNum(book.rates.bindingUpTo100),
      amount: activeTier === 'upTo100' && totalPages > 0 ? safeNum(book.rates.bindingUpTo100) : 0,
      active: activeTier === 'upTo100' && totalPages > 0,
    },
    {
      key: 'binding100To300',
      description: 'Collating/Binding/Trimming (100 to 300 pages)',
      qty: activeTier === 'from100To300' && totalPages > 0 ? 1 : 0,
      unitPrice: safeNum(book.rates.binding100To300),
      amount:
        activeTier === 'from100To300' && totalPages > 0 ? safeNum(book.rates.binding100To300) : 0,
      active: activeTier === 'from100To300' && totalPages > 0,
    },
    {
      key: 'binding300Plus',
      description: 'Collating/Binding/Trimming (300 pages and above)',
      qty: activeTier === 'above300' && totalPages > 0 ? 1 : 0,
      unitPrice: safeNum(book.rates.binding300Plus),
      amount: activeTier === 'above300' && totalPages > 0 ? safeNum(book.rates.binding300Plus) : 0,
      active: activeTier === 'above300' && totalPages > 0,
    },
  ];

  const baseUnitCost = rows.reduce((sum, r) => sum + r.amount, 0);
  const extrasSubtotal = book.extraRows.reduce(
    (sum, r) => sum + safeNum(r.quantity) * safeNum(r.unitPrice),
    0
  );
  const unitCost = baseUnitCost + extrasSubtotal;
  const totalQuotation = unitCost * Math.max(0, safeNum(book.copies));

  return {
    bwQty,
    rawBwQty,
    isPageOverflow,
    recommendedTier,
    activeTier,
    rows,
    extrasSubtotal,
    unitCost,
    totalQuotation,
  };
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function convertBelowThousand(n: number): string {
  const num = Math.floor(n);
  if (num === 0) return '';
  if (num < 20) return ONES[num];
  if (num < 100) {
    const tensPart = TENS[Math.floor(num / 10)];
    const onesPart = num % 10;
    return onesPart > 0 ? `${tensPart}-${ONES[onesPart]}` : tensPart;
  }
  const hundredPart = `${ONES[Math.floor(num / 100)]} Hundred`;
  const remainder = num % 100;
  return remainder > 0 ? `${hundredPart} ${convertBelowThousand(remainder)}` : hundredPart;
}

function integerToWords(n: number): string {
  if (n === 0) return 'Zero';
  const scales = ['', 'Thousand', 'Million', 'Billion'];
  let remaining = Math.floor(n);
  const groups: string[] = [];
  let scaleIndex = 0;

  while (remaining > 0 && scaleIndex < scales.length) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const words = convertBelowThousand(chunk);
      const scale = scales[scaleIndex];
      groups.unshift(scale ? `${words} ${scale}` : words);
    }
    remaining = Math.floor(remaining / 1000);
    scaleIndex += 1;
  }

  return groups.join(' ').trim();
}

export function numberToWordsGhc(amount: number): string {
  const safe = Math.max(0, safeNum(amount));
  const roundedCents = Math.round(safe * 100);
  const cedis = Math.floor(roundedCents / 100);
  const pesewas = roundedCents % 100;

  if (cedis === 0 && pesewas === 0) {
    return 'Zero Ghana Cedis Only';
  }

  const cediLabel = cedis === 1 ? 'Ghana Cedi' : 'Ghana Cedis';
  const pesewaLabel = pesewas === 1 ? 'Pesewa' : 'Pesewas';

  if (cedis > 0 && pesewas === 0) {
    return `${integerToWords(cedis)} ${cediLabel} Only`;
  }
  if (cedis === 0 && pesewas > 0) {
    return `${integerToWords(pesewas)} ${pesewaLabel} Only`;
  }
  return `${integerToWords(cedis)} ${cediLabel} and ${integerToWords(pesewas)} ${pesewaLabel} Only`;
}

export function calcReceiptTotals(
  receipt: Pick<ReceiptData, 'totalInvoiceAmount' | 'previousPayments' | 'amountPaid'>
): {
  totalPaidToDate: number;
  balanceRemaining: number;
  amountInWords: string;
} {
  const totalInvoice = safeNum(receipt.totalInvoiceAmount);
  const prev = safeNum(receipt.previousPayments);
  const paidNow = safeNum(receipt.amountPaid);
  const totalPaidToDate = prev + paidNow;
  const balanceRemaining = Math.max(0, totalInvoice - totalPaidToDate);

  return {
    totalPaidToDate,
    balanceRemaining,
    amountInWords: numberToWordsGhc(paidNow),
  };
}
