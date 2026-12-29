import React from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import type { BookQuotationData, BookSize, LineItem } from '../types/billing';
import { calcBookQuotation, formatGhc, formatPlainNumber } from '../utils/calculations';
import { NumberField, SectionAccordion, TextAreaField } from './FormControls';

interface BookQuotationEditorProps {
  book: BookQuotationData;
  onSelectSize: (size: BookSize) => void;
  onUpdateBook: (patch: Partial<BookQuotationData>) => void;
  onUpdateRate: (key: keyof BookQuotationData['rates'], value: number) => void;
  onAddExtraRow: () => void;
  onUpdateExtraRow: (id: string, patch: Partial<LineItem>) => void;
  onDeleteExtraRow: (id: string) => void;
}

const BOOK_SIZES: BookSize[] = ['A5', 'B5', 'A4'];

export function BookQuotationEditor({
  book,
  onSelectSize,
  onUpdateBook,
  onUpdateRate,
  onAddExtraRow,
  onUpdateExtraRow,
  onDeleteExtraRow,
}: BookQuotationEditorProps) {
  const calc = calcBookQuotation(book);

  const rateItems: Array<{
    key: keyof BookQuotationData['rates'];
    label: string;
    qty: number;
    amount: number;
    isBinding?: boolean;
    tierKey?: 'upTo100' | 'from100To300' | 'above300';
  }> = [
    {
      key: 'bwPage',
      label: 'Black on White Pages',
      qty: calc.bwQty,
      amount: calc.rows[0].amount,
    },
    {
      key: 'greyscalePage',
      label: 'Greyscale Pages',
      qty: book.greyscalePages,
      amount: calc.rows[1].amount,
    },
    {
      key: 'colouredPage',
      label: 'Coloured Pages',
      qty: book.colouredPages,
      amount: calc.rows[2].amount,
    },
    {
      key: 'cover',
      label: 'Cover',
      qty: book.coverQty,
      amount: calc.rows[3].amount,
    },
    {
      key: 'bindingUpTo100',
      label: 'Collating/Binding/Trimming (Up to 100 pages)',
      qty: calc.rows[4].qty,
      amount: calc.rows[4].amount,
      isBinding: true,
      tierKey: 'upTo100',
    },
    {
      key: 'binding100To300',
      label: 'Collating/Binding/Trimming (100 to 300 pages)',
      qty: calc.rows[5].qty,
      amount: calc.rows[5].amount,
      isBinding: true,
      tierKey: 'from100To300',
    },
    {
      key: 'binding300Plus',
      label: 'Collating/Binding/Trimming (300 pages and above)',
      qty: calc.rows[6].qty,
      amount: calc.rows[6].amount,
      isBinding: true,
      tierKey: 'above300',
    },
  ];

  return (
    <div>
      <SectionAccordion
        title="Book Size & Page Breakdown"
        subtitle={`${book.bookSize} · ${book.totalPages} pages · ${book.copies} copies`}
        defaultOpen={true}
      >
        <div className="mb-3">
          <span className="block text-[11px] font-medium text-[#475569] mb-1.5">
            Book Size (auto-loads unit rates)
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-md bg-[#F1F5F9] p-1">
            {BOOK_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onSelectSize(size)}
                className={`rounded py-1.5 text-[13px] font-semibold transition-colors ${
                  book.bookSize === size
                    ? 'bg-[#0F4C81] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#17202A] hover:bg-white/70'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <NumberField
            id="book-total-pages"
            label="Total No. of Pages"
            value={book.totalPages}
            min={0}
            step="1"
            onChange={(v) => onUpdateBook({ totalPages: Math.max(0, Math.round(v)) })}
          />
          <NumberField
            id="book-grey-pages"
            label="Greyscale Pages"
            value={book.greyscalePages}
            min={0}
            step="1"
            onChange={(v) => onUpdateBook({ greyscalePages: Math.max(0, Math.round(v)) })}
          />
          <NumberField
            id="book-colour-pages"
            label="Coloured Pages"
            value={book.colouredPages}
            min={0}
            step="1"
            onChange={(v) => onUpdateBook({ colouredPages: Math.max(0, Math.round(v)) })}
          />
          <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5">
            <div className="text-[10px] font-medium text-[#64748B]">
              Auto B/W Pages
            </div>
            <div
              data-testid="book-bw-qty"
              className={`font-mono text-[14px] font-semibold tabular-nums ${
                calc.isPageOverflow ? 'text-[#9F1239]' : 'text-[#0F4C81]'
              }`}
            >
              {calc.bwQty}
            </div>
          </div>
          <NumberField
            id="book-cover-qty"
            label="Cover Qty / Book"
            value={book.coverQty}
            min={0}
            step="1"
            onChange={(v) => onUpdateBook({ coverQty: Math.max(0, Math.round(v)) })}
          />
          <NumberField
            id="book-copies"
            label="Copies"
            value={book.copies}
            min={0}
            step="1"
            onChange={(v) => onUpdateBook({ copies: Math.max(0, Math.round(v)) })}
          />
        </div>

        {calc.isPageOverflow && (
          <div
            role="alert"
            className="mt-2.5 flex items-start gap-2 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-[12px] text-[#9F1239]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Greyscale ({book.greyscalePages}) + Coloured ({book.colouredPages}) exceeds Total Pages ({book.totalPages}). Black on White Pages clamped to 0.
            </span>
          </div>
        )}
      </SectionAccordion>

      <SectionAccordion
        title="Unit Rates & Binding Tier"
        subtitle={`Unit Cost ${formatGhc(calc.unitCost)}`}
        defaultOpen={true}
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <label className="inline-flex items-center gap-2 text-[#475569] cursor-pointer">
            <input
              type="checkbox"
              checked={book.useAutoBindingTier}
              onChange={(e) =>
                onUpdateBook({ useAutoBindingTier: e.target.checked })
              }
              className="rounded border-[#CBD5E1] text-[#0F4C81] focus:ring-[#0F4C81]"
            />
            <span>Auto-select binding tier by page count</span>
          </label>
          <span className="text-[11px] text-[#64748B]">All rates editable</span>
        </div>

        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[400px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[10px] font-semibold text-[#64748B]">
                <th className="py-1.5 pr-2 font-semibold">Costing Item</th>
                <th className="py-1.5 px-1 w-[56px] text-right font-semibold">Qty</th>
                <th className="py-1.5 px-1 w-[82px] text-right font-semibold">Rate (GH¢)</th>
                <th className="py-1.5 pl-1 w-[82px] text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {rateItems.map((item) => {
                const isSelectedTier =
                  item.isBinding && item.tierKey === calc.activeTier;
                return (
                  <tr
                    key={item.key}
                    className={
                      isSelectedTier ? 'bg-[#F0F7FF]' : 'bg-white'
                    }
                  >
                    <td className="py-1.5 pr-2 text-[12px] text-[#17202A]">
                      {item.isBinding && !book.useAutoBindingTier && item.tierKey ? (
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="binding-tier"
                            checked={book.selectedBindingTier === item.tierKey}
                            onChange={() =>
                              onUpdateBook({ selectedBindingTier: item.tierKey })
                            }
                            className="text-[#0F4C81] focus:ring-[#0F4C81]"
                          />
                          <span>{item.label}</span>
                        </label>
                      ) : (
                        <span className={item.isBinding && !isSelectedTier ? 'text-[#94A3B8]' : ''}>
                          {item.label}
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 px-1 text-right font-mono text-[12px] tabular-nums text-[#475569]">
                      {item.qty}
                    </td>
                    <td className="py-1.5 px-1">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        aria-label={`${item.label} rate`}
                        value={Number.isFinite(book.rates[item.key]) ? book.rates[item.key] : 0}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          onUpdateRate(item.key, Number.isFinite(parsed) ? parsed : 0);
                        }}
                        className="w-full rounded border border-[#CBD5E1] bg-white px-1.5 py-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] focus:border-[#0F4C81] focus:outline-none"
                      />
                    </td>
                    <td className="py-1.5 pl-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] whitespace-nowrap">
                      {formatPlainNumber(item.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionAccordion>

      <SectionAccordion
        title="Extra Book Options (Optional)"
        subtitle={
          book.extraRows.length > 0
            ? `${book.extraRows.length} extra item(s) · ${formatGhc(calc.extrasSubtotal)} / copy`
            : 'e.g. Spot UV, Foil Stamping, ISBN Barcode'
        }
        defaultOpen={false}
      >
        {book.extraRows.length > 0 && (
          <div className="space-y-1.5 mb-2.5">
            {book.extraRows.map((row) => (
              <div key={row.id} className="grid grid-cols-[54px_1fr_76px_26px] gap-1.5 items-center">
                <input
                  type="number"
                  min={0}
                  step="any"
                  aria-label="Extra option quantity"
                  value={row.quantity}
                  onChange={(e) => {
                    const p = parseFloat(e.target.value);
                    onUpdateExtraRow(row.id, { quantity: Number.isFinite(p) ? p : 0 });
                  }}
                  className="rounded border border-[#CBD5E1] px-1.5 py-1 text-right font-mono text-[12px] tabular-nums"
                />
                <input
                  type="text"
                  aria-label="Extra option description"
                  value={row.description}
                  onChange={(e) => onUpdateExtraRow(row.id, { description: e.target.value })}
                  placeholder="Option description"
                  className="rounded border border-[#CBD5E1] px-2 py-1 text-[12px]"
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  aria-label="Extra option unit price"
                  value={row.unitPrice}
                  onChange={(e) => {
                    const p = parseFloat(e.target.value);
                    onUpdateExtraRow(row.id, { unitPrice: Number.isFinite(p) ? p : 0 });
                  }}
                  className="rounded border border-[#CBD5E1] px-1.5 py-1 text-right font-mono text-[12px] tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => onDeleteExtraRow(row.id)}
                  aria-label={`Delete ${row.description || 'extra row'}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-[#94A3B8] hover:bg-[#FFF1F2] hover:text-[#9F1239]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={onAddExtraRow}
          className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#CBD5E1] px-2.5 py-1 text-[11px] font-medium text-[#0F4C81] hover:border-[#0F4C81] hover:bg-[#F0F7FF] transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Extra Option</span>
        </button>
      </SectionAccordion>

      <div className="bg-white px-4 py-4 space-y-3">
        <TextAreaField
          id="book-comments"
          label="Quotation Comments"
          value={book.comments}
          onChange={(v) => onUpdateBook({ comments: v })}
          rows={2}
        />
        <div className="flex items-center justify-between rounded-md bg-[#17202A] px-4 py-2.5 text-white">
          <div>
            <div className="text-[10px] text-[#CBD5E1]">
              Unit Cost: <span className="font-mono">{formatGhc(calc.unitCost)}</span> × {book.copies} copies
            </div>
            <div className="text-[12px] font-semibold tracking-wide">TOTAL QUOTATION</div>
          </div>
          <span
            data-testid="book-total-quotation"
            className="font-mono text-[15px] font-semibold tabular-nums"
          >
            {formatGhc(calc.totalQuotation)}
          </span>
        </div>
      </div>
    </div>
  );
}
