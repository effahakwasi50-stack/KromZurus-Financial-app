export type AppMode = 'commercial' | 'book' | 'receipt';
export type CommercialSubMode = 'estimate' | 'invoice';
export type BookSize = 'A5' | 'B5' | 'A4';

export type CostingSectionId = 'DESIGN' | 'PLATES' | 'PAPER' | 'PRESS' | 'FINISHING';

export type PaymentMethod =
  | 'Cash'
  | 'MTN MoMo'
  | 'Telecel Cash'
  | 'Bank Transfer'
  | 'Cheque';

export type PaymentType =
  | '70% Deposit'
  | 'Balance Payment'
  | 'Full Payment'
  | 'Part Payment';

export interface BrandingConfig {
  companyName: string;
  website: string;
  tel: string;
  email: string;
  logoDataUrl: string | null;
  signatureDataUrl: string | null;
}

export interface DocumentMeta {
  estimateNo: string;
  invoiceNo: string;
  quotationNo: string;
  receiptNo: string;
  date: string;
  jobNo: string;
}

export interface CustomerInfo {
  name: string;
  address: string;
  tel: string;
}

export interface JobDescription {
  jobName: string;
  size: string;
  pages: string;
  material: string;
  origination: string;
  colours: string;
  finishing: string;
  copies: number;
}

export interface CostingRow {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface CostingSection {
  id: CostingSectionId;
  title: string;
  rows: CostingRow[];
}

export interface LineItem {
  id: string;
  quantity: number;
  description: string;
  unitPrice: number;
}

export interface InvoiceAdjustments {
  discountPercent: number;
  transport: number;
  otherAdd: number;
  payments: number;
}

export interface InvoiceData {
  mainItems: LineItem[];
  adjustments: InvoiceAdjustments;
  otherItems: LineItem[];
  comments: string;
}

export interface BookQuotationData {
  bookSize: BookSize;
  totalPages: number;
  greyscalePages: number;
  colouredPages: number;
  coverQty: number;
  copies: number;
  rates: {
    bwPage: number;
    greyscalePage: number;
    colouredPage: number;
    cover: number;
    bindingUpTo100: number;
    binding100To300: number;
    binding300Plus: number;
  };
  useAutoBindingTier: boolean;
  selectedBindingTier: 'upTo100' | 'from100To300' | 'above300';
  extraRows: LineItem[];
  comments: string;
}

export interface ReceiptData {
  invoiceRefNo: string;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  paymentType: PaymentType;
  beingPaymentFor: string;
  totalInvoiceAmount: number;
  previousPayments: number;
  transactionRef: string;
  receivedBy: string;
  notes: string;
}

export interface AppState {
  branding: BrandingConfig;
  meta: DocumentMeta;
  customer: CustomerInfo;
  job: JobDescription;
  estimateSections: CostingSection[];
  estimateComments: string;
  invoice: InvoiceData;
  book: BookQuotationData;
  receipt: ReceiptData;
}
