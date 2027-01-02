import React from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import type { CostingRow, CostingSection, CostingSectionId } from '../types/billing';
import { calcCostingRow, calcEstimateTotals, formatGhc, formatPlainNumber } from '../utils/calculations';
import { NumberField, SectionAccordion, TextAreaField } from './FormControls';

interface EstimateEditorProps {
  sections: CostingSection[];
  copies: number;
  comments: string;
  onUpdateCopies: (copies: number) => void;
  onUpdateRow: (
    sectionId: CostingSectionId,
    rowId: string,
    patch: Partial<CostingRow>
  ) => void;
  onAddRow: (sectionId: CostingSectionId) => void;
  onDeleteRow: (sectionId: CostingSectionId, rowId: string) => void;
  onUpdateComments: (comments: string) => void;
  onSyncToInvoice: () => void;
}

export function EstimateEditor({
  sections,
  copies,
  comments,
  onUpdateCopies,
  onUpdateRow,
  onAddRow,
  onDeleteRow,
  onUpdateComments,
  onSyncToInvoice,
}: EstimateEditorProps) {
  const totals = calcEstimateTotals(sections, copies);

  return (
    <div>
      {/* Quick Copies & Sync bar */}
      <div className="border-b border-[#DDE2E8] bg-[#F8FAFC] px-4 py-3 flex flex-wrap items-end justify-between gap-3">
        <NumberField
          id="est-copies-quick"
          label="Print Copies (Divisor for X Copy)"
          value={copies}
          min={0}
          step="1"
          onChange={(v) => onUpdateCopies(Math.max(0, Math.round(v)))}
          className="w-48"
        />
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[10px] font-medium text-[#64748B]">Unit Cost</div>
            <div
              data-testid="estimate-unit-cost"
              className="font-mono text-[14px] font-semibold tabular-nums text-[#17202A]"
            >
              {formatGhc(totals.unitCost)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-medium text-[#64748B]">Total Estimate</div>
            <div
              data-testid="estimate-total-cost"
              className="font-mono text-[14px] font-semibold tabular-nums text-[#0F4C81]"
            >
              {formatGhc(totals.totalAmount)}
            </div>
          </div>
        </div>
      </div>

      {/* Costing Sections */}
      {sections.map((section) => {
        const secTotal = totals.sectionTotals[section.id] ?? { amount: 0, perCopy: 0 };
        const activeCount = section.rows.filter((r) => r.qty > 0).length;

        return (
          <SectionAccordion
            key={section.id}
            title={section.title}
            subtitle={
              section.rows.length > 0
                ? `${activeCount} active · Subtotal ${formatGhc(secTotal.amount)}`
                : 'No rows added'
            }
            defaultOpen={true}
            rightSlot={
              <button
                type="button"
                onClick={() => onAddRow(section.id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F4C81] hover:border-[#0F4C81] hover:bg-[#F0F7FF] transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            }
          >
            {section.rows.length > 0 && (
              <div className="overflow-x-auto -mx-1 px-1">
                <table className="w-full min-w-[420px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[10px] font-semibold text-[#64748B]">
                      <th className="py-1.5 pr-2 font-semibold">Description</th>
                      <th className="py-1.5 px-1 w-[68px] text-right font-semibold">Qty</th>
                      <th className="py-1.5 px-1 w-[82px] text-right font-semibold">Unit (GH¢)</th>
                      <th className="py-1.5 px-1 w-[80px] text-right font-semibold">Amount</th>
                      <th className="py-1.5 pl-1 w-[68px] text-right font-semibold">X Copy</th>
                      <th className="py-1.5 w-7" aria-label="Remove row" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {section.rows.map((row) => {
                      const calc = calcCostingRow(row, copies);
                      return (
                        <tr
                          key={row.id}
                          className={row.qty > 0 ? 'bg-[#F0F7FF]/45' : 'bg-white'}
                        >
                          <td className="py-1 pr-1.5">
                            <input
                              type="text"
                              aria-label={`${section.title} item description`}
                              value={row.description}
                              onChange={(e) =>
                                onUpdateRow(section.id, row.id, {
                                  description: e.target.value,
                                })
                              }
                              placeholder="Enter description"
                              className="w-full rounded border border-transparent bg-transparent px-1.5 py-1 text-[12px] text-[#17202A] hover:border-[#CBD5E1] focus:border-[#0F4C81] focus:bg-white focus:outline-none"
                            />
                          </td>
                          <td className="py-1 px-1">
                            <input
                              type="number"
                              min={0}
                              step="any"
                              aria-label={`${row.description || section.title} quantity`}
                              value={Number.isFinite(row.qty) ? row.qty : 0}
                              onChange={(e) => {
                                const parsed = parseFloat(e.target.value);
                                onUpdateRow(section.id, row.id, {
                                  qty: Number.isFinite(parsed) ? parsed : 0,
                                });
                              }}
                              className="w-full rounded border border-[#CBD5E1] bg-white px-1.5 py-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] focus:border-[#0F4C81] focus:outline-none"
                            />
                          </td>
                          <td className="py-1 px-1">
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              aria-label={`${row.description || section.title} unit price`}
                              value={Number.isFinite(row.unitPrice) ? row.unitPrice : 0}
                              onChange={(e) => {
                                const parsed = parseFloat(e.target.value);
                                onUpdateRow(section.id, row.id, {
                                  unitPrice: Number.isFinite(parsed) ? parsed : 0,
                                });
                              }}
                              className="w-full rounded border border-[#CBD5E1] bg-white px-1.5 py-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] focus:border-[#0F4C81] focus:outline-none"
                            />
                          </td>
                          <td className="py-1 px-1 text-right font-mono text-[12px] tabular-nums text-[#17202A] whitespace-nowrap">
                            {formatPlainNumber(calc.amount)}
                          </td>
                          <td className="py-1 pl-1 text-right font-mono text-[11px] tabular-nums text-[#64748B] whitespace-nowrap">
                            {formatPlainNumber(calc.perCopy, 3)}
                          </td>
                          <td className="py-1 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteRow(section.id, row.id)}
                              aria-label={`Delete ${row.description || 'row'}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded text-[#94A3B8] hover:bg-[#FFF1F2] hover:text-[#9F1239] transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <div className="mt-2.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onAddRow(section.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#CBD5E1] px-2.5 py-1 text-[11px] font-medium text-[#0F4C81] hover:border-[#0F4C81] hover:bg-[#F0F7FF] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add {section.title} Row</span>
                  </button>
                  <div className="text-[11px] text-[#475569]">
                    Subtotal:{' '}
                    <span className="font-mono font-semibold tabular-nums text-[#17202A]">
                      {formatGhc(secTotal.amount)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </SectionAccordion>
        );
      })}

      {/* Comments + Sync to Invoice */}
      <div className="bg-white px-4 py-4 space-y-4">
        <TextAreaField
          id="est-comments"
          label="Estimate Comments"
          value={comments}
          onChange={onUpdateComments}
          rows={2}
          placeholder="Turnaround time, artwork notes, or validity period"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-3">
          <div>
            <div className="text-[12px] font-semibold text-[#17202A]">
              Ready to bill this job?
            </div>
            <div className="text-[11px] text-[#64748B]">
              Pulls Job Name, {copies} copies &amp; unit cost ({formatGhc(totals.unitCost)}) into Invoice.
            </div>
          </div>
          <button
            type="button"
            onClick={onSyncToInvoice}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#0F4C81] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#0A3760] transition-colors whitespace-nowrap"
          >
            <span>Sync to Invoice</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
