import type {
  AppState,
  BookSize,
  CostingSection,
  PaymentMethod,
  PaymentType,
} from '../types/billing';

export const FIXED_BRANDING = {
  companyName: 'kromZURUS',
  website: 'https://kromzurus.netlify.app/',
  tel: '024-4629051 / 027-4629051',
  email: 'kromzurus@gmail.com',
} as const;

export const DEFAULT_MANAGER_SIGNATURE_URL =
  '/assets/aistudio/Signature.jpg_b9047e2e.jpeg';

export const FIXED_NOTES = [
  'All prices are quoted in Ghana Cedis.',
  'Once estimate is ordered and 70% of payment is made, there will be no refund of said payment once production begins.',
  'The actual cost can only be determined during actual production although the price may stay the same. This remains as an ESTIMATE',
] as const;

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'MTN MoMo',
  'Telecel Cash',
  'Bank Transfer',
  'Cheque',
];

export const PAYMENT_TYPES: PaymentType[] = [
  '70% Deposit',
  'Balance Payment',
  'Full Payment',
  'Part Payment',
];

export const BOOK_RATES_BY_SIZE: Record<
  BookSize,
  {
    bwPage: number;
    greyscalePage: number;
    colouredPage: number;
    cover: number;
    bindingUpTo100: number;
    binding100To300: number;
    binding300Plus: number;
  }
> = {
  A5: {
    bwPage: 0.1,
    greyscalePage: 0.15,
    colouredPage: 0.75,
    cover: 3.0,
    bindingUpTo100: 3.0,
    binding100To300: 4.0,
    binding300Plus: 5.0,
  },
  B5: {
    bwPage: 0.12,
    greyscalePage: 0.15,
    colouredPage: 1.0,
    cover: 4.0,
    bindingUpTo100: 4.0,
    binding100To300: 5.0,
    binding300Plus: 6.0,
  },
  A4: {
    bwPage: 0.15,
    greyscalePage: 0.2,
    colouredPage: 1.0,
    cover: 5.0,
    bindingUpTo100: 4.0,
    binding100To300: 5.0,
    binding300Plus: 6.0,
  },
};

export function createDefaultEstimateSections(): CostingSection[] {
  return [
    { id: 'DESIGN', title: 'DESIGN', rows: [] },
    { id: 'PLATES', title: 'PLATES', rows: [] },
    { id: 'PAPER', title: 'PAPER', rows: [] },
    { id: 'PRESS', title: 'PRESS', rows: [] },
    { id: 'FINISHING', title: 'FINISHING', rows: [] },
  ];
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialAppState(): AppState {
  const today = getTodayIsoDate();
  return {
    branding: {
      companyName: FIXED_BRANDING.companyName,
      website: FIXED_BRANDING.website,
      tel: FIXED_BRANDING.tel,
      email: FIXED_BRANDING.email,
      logoDataUrl: null,
      signatureDataUrl: DEFAULT_MANAGER_SIGNATURE_URL,
    },
    meta: {
      estimateNo: 'EST-2026-014',
      invoiceNo: 'INV-2026-014',
      quotationNo: 'QTN-2026-008',
      receiptNo: 'RCT-2026-011',
      date: today,
      jobNo: 'KZ-1042',
    },
    customer: {
      name: 'Gracefield Corporate Services',
      address: '14 Independence Avenue, Osu, Accra',
      tel: '024-5182290',
    },
    job: {
      jobName: 'Tri-Fold Company Profile Brochure',
      size: 'A4 Folded to DL',
      pages: '6 Panels (Double-Sided)',
      material: '150gsm Gloss Art Paper',
      origination: 'Print-Ready Artwork / Kord Plates',
      colours: 'Full Colour (4/4 CMYK)',
      finishing: 'Machine Folding & Precision Trimming',
      copies: 500,
    },
    estimateSections: createDefaultEstimateSections(),
    estimateComments:
      'Production turnaround is 4 working days upon artwork approval and 70% deposit confirmation.',
    invoice: {
      mainItems: [],
      adjustments: {
        discountPercent: 0,
        transport: 0,
        otherAdd: 0,
        payments: 0,
      },
      otherItems: [],
      comments: 'Thank you for choosing kromZURUS. Delivery arranged within Accra Metro.',
    },
    book: {
      bookSize: 'B5',
      totalPages: 120,
      greyscalePages: 12,
      colouredPages: 8,
      coverQty: 1,
      copies: 200,
      rates: { ...BOOK_RATES_BY_SIZE.B5 },
      useAutoBindingTier: true,
      selectedBindingTier: 'from100To300',
      extraRows: [],
      comments:
        'Includes soft-touch matte laminated 250gsm Art Card cover and perfect binding. Delivery in 7 working days.',
    },
    receipt: {
      invoiceRefNo: 'INV-2026-014',
      amountPaid: 280,
      paymentMethod: 'MTN MoMo',
      paymentType: '70% Deposit',
      beingPaymentFor: 'Tri-Fold Company Profile Brochure (500 Copies)',
      totalInvoiceAmount: 400,
      previousPayments: 0,
      transactionRef: 'MP-261229-88412',
      receivedBy: 'Accounts Manager',
      notes: 'Deposit acknowledged for press commencement. Balance due upon delivery.',
    },
  };
}
