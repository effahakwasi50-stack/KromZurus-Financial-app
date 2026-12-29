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

export const FIXED_NOTES = [
  'All prices are quoted in Ghana Cedis.',
  'By our payment policy, you are to pay at least 70% of the price quoted before commencement of the order and the remaining on delivery. Thank You.',
  'All Estimates are subject to change in respect of actual production. The actual cost can only be determined during actual production although the price may stay the same. This remains as an ESTIMATE',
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
    {
      id: 'DESIGN',
      title: 'DESIGN',
      rows: [
        { id: 'des-1', description: 'Designing (per Page)', qty: 2, unitPrice: 20.0 },
        { id: 'des-2', description: 'Proofs (Colour)', qty: 2, unitPrice: 5.0 },
        { id: 'des-3', description: 'Proofs (Black/White)', qty: 0, unitPrice: 1.0 },
        { id: 'des-4', description: 'Page Design (Book Work)', qty: 0, unitPrice: 5.0 },
        { id: 'des-5', description: 'Layout (Simple Text Page)', qty: 0, unitPrice: 1.0 },
        { id: 'des-6', description: 'Laser Film (A4)', qty: 0, unitPrice: 3.0 },
        { id: 'des-7', description: 'Laser Film (A3)', qty: 0, unitPrice: 6.0 },
        { id: 'des-8', description: 'Image Setter (A2)', qty: 0, unitPrice: 60.0 },
        { id: 'des-9', description: 'Image Setter (A3)', qty: 0, unitPrice: 40.0 },
        { id: 'des-10', description: 'Image Setter (A4)', qty: 0, unitPrice: 30.0 },
        { id: 'des-11', description: 'Image Setter (15 X 20)', qty: 0, unitPrice: 50.0 },
      ],
    },
    {
      id: 'PLATES',
      title: 'PLATES',
      rows: [
        { id: 'plt-1', description: 'Kord', qty: 4, unitPrice: 7.5 },
        { id: 'plt-2', description: 'Kora', qty: 0, unitPrice: 5.0 },
      ],
    },
    {
      id: 'PAPER',
      title: 'PAPER',
      rows: [
        { id: 'pap-1', description: 'Bond', qty: 0, unitPrice: 0.3 },
        { id: 'pap-2', description: 'ArtPaper', qty: 250, unitPrice: 0.5 },
        { id: 'pap-3', description: 'Art Card / Kromokote', qty: 0, unitPrice: 1.5 },
        { id: 'pap-4', description: 'Chip Board', qty: 0, unitPrice: 0.8 },
        { id: 'pap-5', description: 'Overs (Main Stock)', qty: 25, unitPrice: 0.5 },
        { id: 'pap-6', description: 'Overs (Cover / Extra)', qty: 0, unitPrice: 0.0 },
      ],
    },
    {
      id: 'PRESS',
      title: 'PRESS',
      rows: [
        { id: 'prs-1', description: 'Make Ready', qty: 4, unitPrice: 10.0 },
        { id: 'prs-2', description: 'Impression', qty: 2000, unitPrice: 0.01 },
      ],
    },
    {
      id: 'FINISHING',
      title: 'FINISHING',
      rows: [
        { id: 'fin-1', description: 'Folding', qty: 500, unitPrice: 0.05 },
        {
          id: 'fin-2',
          description: 'Platten Works (Creasing/Cutting/Num/Perfo)',
          qty: 0,
          unitPrice: 0.1,
        },
        { id: 'fin-3', description: 'Stitching', qty: 0, unitPrice: 0.1 },
        { id: 'fin-4', description: 'Glueing', qty: 0, unitPrice: 0.3 },
        { id: 'fin-5', description: 'Cutting (Per Ream)', qty: 1, unitPrice: 4.0 },
        { id: 'fin-6', description: 'Trimming', qty: 500, unitPrice: 0.05 },
        { id: 'fin-7', description: 'Collating', qty: 0, unitPrice: 0.1 },
        { id: 'fin-8', description: 'Wire-O Binding', qty: 0, unitPrice: 1.0 },
        { id: 'fin-9', description: 'Lamination (A3)', qty: 0, unitPrice: 0.7 },
      ],
    },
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
      signatureDataUrl: null,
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
      mainItems: [
        {
          id: 'inv-main-1',
          quantity: 500,
          description: 'Tri-Fold Company Profile Brochure (150gsm Art Paper, 4/4 CMYK)',
          unitPrice: 0.66,
        },
      ],
      adjustments: {
        discountPercent: 0,
        transport: 40,
        otherAdd: 0,
        payments: 0,
      },
      otherItems: [
        {
          id: 'inv-oth-1',
          quantity: 2,
          description: 'Express Colour Proof Hardcopies',
          unitPrice: 15,
        },
      ],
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
