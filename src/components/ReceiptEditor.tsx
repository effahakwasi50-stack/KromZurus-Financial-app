import React from 'react';
import { ArrowDownLeft, PenTool } from 'lucide-react';
import type { PaymentMethod, PaymentType, ReceiptData } from '../types/billing';
import { calcReceiptTotals, formatGhc } from '../utils/calculations';
import { PAYMENT_METHODS, PAYMENT_TYPES } from '../utils/defaults';
import { NumberField, SectionAccordion, TextAreaField, TextField } from './FormControls';

interface ReceiptEditorProps {
  receipt: ReceiptData;
  hasSignature: boolean;
  onUpdateReceipt: (patch: Partial<ReceiptData>) => void;
  onPullFromInvoice: () => void;
  onOpenSignaturePad: () => void;
}

export function ReceiptEditor({
  receipt,
  hasSignature,
  onUpdateReceipt,
  onPullFromInvoice,
  onOpenSignaturePad,
}: ReceiptEditorProps) {
  const calc = calcReceiptTotals(receipt);

  return (
    <div>
      <div className="border-b border-[#DDE2E8] bg-[#F8FAFC] px-4 py-2.5 flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#475569]">
          Copy reference &amp; totals from active Invoice
        </span>
        <button
          type="button"
          onClick={onPullFromInvoice}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F4C81] hover:border-[#0F4C81] hover:bg-[#F0F7FF] transition-colors whitespace-nowrap"
        >
          <ArrowDownLeft className="h-3.5 w-3.5" />
          <span>Pull from Invoice</span>
        </button>
      </div>

      <SectionAccordion
        title="Payment Details"
        subtitle={`${receipt.paymentMethod} · ${receipt.paymentType}`}
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <TextField
            id="rct-inv-ref"
            label="Invoice Ref No."
            value={receipt.invoiceRefNo}
            onChange={(v) => onUpdateReceipt({ invoiceRefNo: v })}
            placeholder="e.g. INV-2026-014"
          />
          <NumberField
            id="rct-amount-paid"
            label="Amount Paid (GH¢)"
            value={receipt.amountPaid}
            min={0}
            step="0.01"
            prefix="GH¢"
            onChange={(v) => onUpdateReceipt({ amountPaid: Math.max(0, v) })}
          />
          <div className="sm:col-span-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
            <div className="text-[10px] font-medium text-[#64748B]">
              Amount in Words (auto-generated)
            </div>
            <div
              data-testid="receipt-amount-words"
              className="text-[12px] font-medium italic text-[#17202A] mt-0.5"
            >
              {calc.amountInWords}
            </div>
          </div>

          <div>
            <label
              htmlFor="rct-method"
              className="block text-[11px] font-medium text-[#475569] mb-1"
            >
              Payment Method
            </label>
            <select
              id="rct-method"
              value={receipt.paymentMethod}
              onChange={(e) =>
                onUpdateReceipt({ paymentMethod: e.target.value as PaymentMethod })
              }
              className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[13px] text-[#17202A] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rct-type"
              className="block text-[11px] font-medium text-[#475569] mb-1"
            >
              Payment Type
            </label>
            <select
              id="rct-type"
              value={receipt.paymentType}
              onChange={(e) =>
                onUpdateReceipt({ paymentType: e.target.value as PaymentType })
              }
              className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[13px] text-[#17202A] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
            >
              {PAYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <TextField
            id="rct-being-for"
            label="Being Payment For (Job Name / Description)"
            value={receipt.beingPaymentFor}
            onChange={(v) => onUpdateReceipt({ beingPaymentFor: v })}
            placeholder="Describe print job or invoice items"
            className="sm:col-span-2"
          />

          <TextField
            id="rct-tx-ref"
            label="Transaction / Cheque Ref (Optional)"
            value={receipt.transactionRef}
            onChange={(v) => onUpdateReceipt({ transactionRef: v })}
            placeholder="MoMo ID or cheque no."
          />
          <TextField
            id="rct-received-by"
            label="Received By"
            value={receipt.receivedBy}
            onChange={(v) => onUpdateReceipt({ receivedBy: v })}
            placeholder="e.g. Accounts Manager"
          />
        </div>
      </SectionAccordion>

      <SectionAccordion
        title="Balance Summary"
        subtitle={`Remaining ${formatGhc(calc.balanceRemaining)}`}
        defaultOpen={true}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <NumberField
            id="rct-total-invoice"
            label="Total Invoice Amount"
            value={receipt.totalInvoiceAmount}
            min={0}
            step="0.01"
            prefix="GH¢"
            onChange={(v) => onUpdateReceipt({ totalInvoiceAmount: Math.max(0, v) })}
          />
          <NumberField
            id="rct-prev-payments"
            label="Previous Payments"
            value={receipt.previousPayments}
            min={0}
            step="0.01"
            prefix="GH¢"
            onChange={(v) => onUpdateReceipt({ previousPayments: Math.max(0, v) })}
          />
        </div>

        <div className="mt-3 rounded-md bg-[#17202A] px-4 py-2.5 flex items-center justify-between text-white">
          <span className="text-[12px] font-semibold tracking-wide">BALANCE REMAINING</span>
          <span
            data-testid="receipt-balance-remaining"
            className="font-mono text-[15px] font-semibold tabular-nums"
          >
            {formatGhc(calc.balanceRemaining)}
          </span>
        </div>
      </SectionAccordion>

      <div className="bg-white px-4 py-4 space-y-3">
        <TextAreaField
          id="rct-notes"
          label="Receipt Note"
          value={receipt.notes}
          onChange={(v) => onUpdateReceipt({ notes: v })}
          rows={2}
        />

        <div className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
          <div>
            <div className="text-[12px] font-semibold text-[#17202A]">
              Authorized Signature
            </div>
            <div className="text-[11px] text-[#64748B]">
              {hasSignature
                ? 'Manager signature is automatically applied to documents'
                : 'No signature attached yet'}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSignaturePad}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0F4C81] hover:border-[#0F4C81] transition-colors whitespace-nowrap"
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>{hasSignature ? 'Edit Signature' : 'Draw / Upload'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
