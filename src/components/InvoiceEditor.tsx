import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { InvoiceAdjustments, InvoiceData, LineItem } from '../types/billing';
import { calcInvoiceTotals, formatGhc, formatPlainNumber } from '../utils/calculations';
import { NumberField, SectionAccordion, TextAreaField } from './FormControls';

interface InvoiceEditorProps {
  invoice: InvoiceData;
  onUpdateMainItem: (id: string, patch: Partial<LineItem>) => void;
  onAddMainItem: () => void;
  onDeleteMainItem: (id: string) => void;
  onUpdateAdjustments: (patch: Partial<InvoiceAdjustments>) => void;
  onUpdateOtherItem: (id: string, patch: Partial<LineItem>) => void;
  onAddOtherItem: () => void;
  onDeleteOtherItem: (id: string) => void;
  onUpdateComments: (comments: string) => void;
}

function LineItemTable({
  items,
  labelPrefix,
  onUpdate,
  onDelete,
  onAdd,
  addLabel,
}: {
  items: LineItem[];
  labelPrefix: string;
  onUpdate: (id: string, patch: Partial<LineItem>) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  addLabel: string;
}) {
  return (
    <div>
      <div className="overflow-x-auto -mx-1 px-1">
        <table className="w-full min-w-[400px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[10px] font-semibold text-[#64748B]">
              <th className="py-1.5 pr-1 w-[68px] text-right font-semibold">Qty</th>
              <th className="py-1.5 px-1.5 font-semibold">Description</th>
              <th className="py-1.5 px-1 w-[86px] text-right font-semibold">Unit (GH¢)</th>
              <th className="py-1.5 pl-1 w-[86px] text-right font-semibold">Amount</th>
              <th className="py-1.5 w-7" aria-label="Remove row" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-3 text-center text-[12px] text-[#94A3B8]">
                  No items added yet.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-1.5 pr-1">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      aria-label={`${labelPrefix} row ${idx + 1} quantity`}
                      value={Number.isFinite(item.quantity) ? item.quantity : 0}
                      onChange={(e) => {
                        const parsed = parseFloat(e.target.value);
                        onUpdate(item.id, { quantity: Number.isFinite(parsed) ? parsed : 0 });
                      }}
                      className="w-full rounded border border-[#CBD5E1] bg-white px-1.5 py-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </td>
                  <td className="py-1.5 px-1.5">
                    <input
                      type="text"
                      aria-label={`${labelPrefix} row ${idx + 1} description`}
                      value={item.description}
                      onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                      placeholder="Item description"
                      className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[12px] text-[#17202A] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </td>
                  <td className="py-1.5 px-1">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      aria-label={`${labelPrefix} row ${idx + 1} unit price`}
                      value={Number.isFinite(item.unitPrice) ? item.unitPrice : 0}
                      onChange={(e) => {
                        const parsed = parseFloat(e.target.value);
                        onUpdate(item.id, { unitPrice: Number.isFinite(parsed) ? parsed : 0 });
                      }}
                      className="w-full rounded border border-[#CBD5E1] bg-white px-1.5 py-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </td>
                  <td className="py-1.5 pl-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] whitespace-nowrap">
                    {formatPlainNumber(item.quantity * item.unitPrice)}
                  </td>
                  <td className="py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Remove ${item.description || 'line item'}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-[#94A3B8] hover:bg-[#FFF1F2] hover:text-[#9F1239] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="mt-2.5 inline-flex items-center gap-1 rounded-md border border-dashed border-[#CBD5E1] px-2.5 py-1 text-[11px] font-medium text-[#0F4C81] hover:border-[#0F4C81] hover:bg-[#F0F7FF] transition-colors"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{addLabel}</span>
      </button>
    </div>
  );
}

export function InvoiceEditor({
  invoice,
  onUpdateMainItem,
  onAddMainItem,
  onDeleteMainItem,
  onUpdateAdjustments,
  onUpdateOtherItem,
  onAddOtherItem,
  onDeleteOtherItem,
  onUpdateComments,
}: InvoiceEditorProps) {
  const totals = calcInvoiceTotals(
    invoice.mainItems,
    invoice.adjustments,
    invoice.otherItems
  );

  return (
    <div>
      <SectionAccordion
        title="Main Line Items"
        subtitle={`Subtotal ${formatGhc(totals.mainSubtotal)}`}
        defaultOpen={true}
      >
        <LineItemTable
          items={invoice.mainItems}
          labelPrefix="Main"
          onUpdate={onUpdateMainItem}
          onDelete={onDeleteMainItem}
          onAdd={onAddMainItem}
          addLabel="Add Main Item"
        />
      </SectionAccordion>

      <SectionAccordion
        title="Discounts, Additions & Payments"
        subtitle={`Main Total ${formatGhc(totals.mainTotal)}`}
        defaultOpen={true}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <NumberField
            id="inv-discount"
            label="Discount (%)"
            value={invoice.adjustments.discountPercent}
            min={0}
            step="0.5"
            suffix="%"
            onChange={(v) => onUpdateAdjustments({ discountPercent: Math.max(0, v) })}
          />
          <NumberField
            id="inv-transport"
            label="Transport"
            value={invoice.adjustments.transport}
            min={0}
            step="0.01"
            prefix="GH¢"
            onChange={(v) => onUpdateAdjustments({ transport: Math.max(0, v) })}
          />
          <NumberField
            id="inv-other-add"
            label="Other Add."
            value={invoice.adjustments.otherAdd}
            min={0}
            step="0.01"
            prefix="GH¢"
            onChange={(v) => onUpdateAdjustments({ otherAdd: Math.max(0, v) })}
          />
          <NumberField
            id="inv-payments"
            label="Payments (Subtracted)"
            value={invoice.adjustments.payments}
            min={0}
            step="0.01"
            prefix="GH¢"
            onChange={(v) => onUpdateAdjustments({ payments: Math.max(0, v) })}
          />
        </div>
        <div className="mt-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 space-y-1 text-[12px]">
          <div className="flex justify-between text-[#475569]">
            <span>Discount Amount</span>
            <span className="font-mono tabular-nums">-{formatGhc(totals.discountAmount)}</span>
          </div>
          <div className="flex justify-between font-semibold text-[#17202A]">
            <span>TOTAL</span>
            <span data-testid="invoice-main-total" className="font-mono tabular-nums">
              {formatGhc(totals.mainTotal)}
            </span>
          </div>
        </div>
      </SectionAccordion>

      <SectionAccordion
        title="OTHERS (Additional Items)"
        subtitle={`Extra prints, delivery, etc. · ${formatGhc(totals.othersSubtotal)}`}
        defaultOpen={true}
      >
        <LineItemTable
          items={invoice.otherItems}
          labelPrefix="Others"
          onUpdate={onUpdateOtherItem}
          onDelete={onDeleteOtherItem}
          onAdd={onAddOtherItem}
          addLabel="Add OTHERS Row"
        />
      </SectionAccordion>

      <div className="bg-white px-4 py-4 space-y-3">
        <TextAreaField
          id="inv-comments"
          label="Comments"
          value={invoice.comments}
          onChange={onUpdateComments}
          rows={2}
          placeholder="Delivery schedule, payment reference, or notes"
        />
        <div className="flex items-center justify-between rounded-md bg-[#17202A] px-4 py-2.5 text-white">
          <span className="text-[12px] font-semibold tracking-wide">GRAND TOTAL</span>
          <span
            data-testid="invoice-grand-total"
            className="font-mono text-[15px] font-semibold tabular-nums"
          >
            {formatGhc(totals.grandTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
