import React from 'react';
import type { AppState } from '../../types/billing';
import {
  calcBookQuotation,
  calcCostingRow,
  calcEstimateTotals,
  calcInvoiceTotals,
  calcReceiptTotals,
  formatDisplayDate,
  formatGhc,
  formatPlainNumber,
} from '../../utils/calculations';
import {
  A4_SHEET_STYLE,
  DOC_COLORS,
  DocBanner,
  DocHeader,
  DocNotesAndBanner,
  MONO_STYLE,
} from './DocChrome';

function InfoGridRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', fontSize: '10.5px', lineHeight: '1.45', marginBottom: '3px' }}>
      <span
        style={{
          width: '104px',
          flexShrink: 0,
          fontWeight: 700,
          color: DOC_COLORS.ink,
        }}
      >
        {label}
      </span>
      <span style={{ color: DOC_COLORS.inkSoft, wordBreak: 'break-word' }}>
        {value || '—'}
      </span>
    </div>
  );
}

function JobDescriptionBox({
  items,
}: {
  items: Array<{ label: string; value: string }>;
}) {
  return (
    <div
      style={{
        border: `1.5px solid ${DOC_COLORS.border}`,
        marginBottom: '12px',
      }}
    >
      <div
        style={{
          backgroundColor: DOC_COLORS.surfaceAlt,
          borderBottom: `1px solid ${DOC_COLORS.border}`,
          padding: '4px 10px',
          fontSize: '9.5px',
          fontWeight: 700,
          letterSpacing: '0.1em',
          color: DOC_COLORS.ink,
        }}
      >
        JOB DESCRIPTION
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '4px 18px',
          padding: '8px 10px',
          fontSize: '10.5px',
        }}
      >
        {items.map((item) => (
          <div key={item.label} style={{ display: 'flex', gap: '6px' }}>
            <span style={{ fontWeight: 700, color: DOC_COLORS.ink, minWidth: '108px', flexShrink: 0 }}>
              {item.label}:
            </span>
            <span style={{ color: DOC_COLORS.inkSoft }}>{item.value || '—'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EstimatePreview({
  state,
  showEmptyRows,
}: {
  state: AppState;
  showEmptyRows: boolean;
}) {
  const { branding, meta, customer, job, estimateSections, estimateComments } = state;
  const totals = calcEstimateTotals(estimateSections, job.copies);

  return (
    <article data-pdf-sheet="true" style={A4_SHEET_STYLE}>
      <DocHeader branding={branding} jobNo={meta.jobNo} />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          gap: '16px',
          border: `1px solid ${DOC_COLORS.borderSoft}`,
          padding: '9px 12px',
          marginBottom: '10px',
          backgroundColor: DOC_COLORS.surfaceAlt,
        }}
      >
        <div>
          <InfoGridRow label="Customer:" value={customer.name} />
          <InfoGridRow label="Address:" value={customer.address} />
          <InfoGridRow label="Tel:" value={customer.tel} />
        </div>
        <div>
          <InfoGridRow label="Estimate No.:" value={meta.estimateNo} />
          <InfoGridRow label="Date:" value={formatDisplayDate(meta.date)} />
          <InfoGridRow label="Copies:" value={job.copies.toLocaleString('en-US')} />
        </div>
      </div>

      <DocBanner title="COMMERCIAL ESTIMATE" />

      <JobDescriptionBox
        items={[
          { label: 'Job Name', value: job.jobName },
          { label: 'Size', value: job.size },
          { label: 'No. of Pages', value: job.pages },
          { label: 'Material', value: job.material },
          { label: 'Origination', value: job.origination },
          { label: 'Colours', value: job.colours },
          { label: 'Finishing', value: job.finishing },
          { label: 'Quantity / Copies', value: job.copies.toLocaleString('en-US') },
        ]}
      />

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: `1.5px solid ${DOC_COLORS.border}`,
          marginBottom: '10px',
          fontSize: '9.5px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: DOC_COLORS.ink, color: DOC_COLORS.white }}>
            <th style={{ textAlign: 'left', padding: '5px 8px', fontWeight: 700, borderRight: '1px solid #334155' }}>
              DESCRIPTION
            </th>
            <th style={{ textAlign: 'right', padding: '5px 8px', width: '72px', fontWeight: 700, borderRight: '1px solid #334155' }}>
              QUANTITY
            </th>
            <th style={{ textAlign: 'right', padding: '5px 8px', width: '112px', fontWeight: 700, borderRight: '1px solid #334155', whiteSpace: 'nowrap' }}>
              UNIT PRICE (GH¢)
            </th>
            <th style={{ textAlign: 'right', padding: '5px 8px', width: '104px', fontWeight: 700, borderRight: '1px solid #334155', whiteSpace: 'nowrap' }}>
              AMOUNT (GH¢)
            </th>
            <th style={{ textAlign: 'right', padding: '5px 8px', width: '74px', fontWeight: 700, whiteSpace: 'nowrap' }}>
              X COPY
            </th>
          </tr>
        </thead>
        <tbody>
          {estimateSections.map((section) => {
            const rowsToRender = showEmptyRows
              ? section.rows
              : section.rows.filter((r) => r.qty > 0);
            const secTotal = totals.sectionTotals[section.id] ?? { amount: 0, perCopy: 0 };

            return (
              <React.Fragment key={section.id}>
                <tr
                  style={{
                    backgroundColor: DOC_COLORS.brandLight,
                    borderTop: `1px solid ${DOC_COLORS.border}`,
                    borderBottom: `1px solid ${DOC_COLORS.borderSoft}`,
                  }}
                >
                  <td
                    colSpan={3}
                    style={{
                      padding: '3.5px 8px',
                      fontWeight: 700,
                      fontSize: '9px',
                      letterSpacing: '0.08em',
                      color: DOC_COLORS.brand,
                    }}
                  >
                    {section.title}
                  </td>
                  <td
                    style={{
                      ...MONO_STYLE,
                      textAlign: 'right',
                      padding: '3.5px 8px',
                      fontWeight: 600,
                      fontSize: '9px',
                      color: DOC_COLORS.brand,
                    }}
                  >
                    {formatPlainNumber(secTotal.amount)}
                  </td>
                  <td
                    style={{
                      ...MONO_STYLE,
                      textAlign: 'right',
                      padding: '3.5px 8px',
                      fontSize: '9px',
                      color: DOC_COLORS.brand,
                    }}
                  >
                    {formatPlainNumber(secTotal.perCopy, 3)}
                  </td>
                </tr>
                {rowsToRender.length === 0 ? (
                  <tr style={{ borderBottom: `1px solid #E2E8F0` }}>
                    <td colSpan={5} style={{ padding: '3px 8px', fontSize: '9px', color: '#94A3B8', fontStyle: 'italic' }}>
                      No active items in {section.title}
                    </td>
                  </tr>
                ) : (
                  rowsToRender.map((row) => {
                    const calc = calcCostingRow(row, job.copies);
                    return (
                      <tr key={row.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '3.2px 8px', borderRight: '1px solid #E2E8F0', color: DOC_COLORS.ink }}>
                          {row.description}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '3.2px 8px', borderRight: '1px solid #E2E8F0' }}>
                          {formatPlainNumber(row.qty, Number.isInteger(row.qty) ? 0 : 2)}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '3.2px 8px', borderRight: '1px solid #E2E8F0' }}>
                          {formatPlainNumber(row.unitPrice)}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '3.2px 8px', borderRight: '1px solid #E2E8F0' }}>
                          {formatPlainNumber(calc.amount)}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '3.2px 8px', color: DOC_COLORS.muted }}>
                          {formatPlainNumber(calc.perCopy, 3)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px', marginBottom: '10px' }}>
        <div
          style={{
            border: `1px solid ${DOC_COLORS.borderSoft}`,
            padding: '7px 10px',
            fontSize: '9.5px',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '9px', letterSpacing: '0.08em', color: DOC_COLORS.ink, marginBottom: '3px' }}>
            COMMENTS
          </div>
          <div style={{ color: DOC_COLORS.inkSoft, lineHeight: '1.45', whiteSpace: 'pre-wrap' }}>
            {estimateComments || '—'}
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', border: `1.5px solid ${DOC_COLORS.border}`, fontSize: '10.5px' }}>
          <tbody>
            <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
              <td style={{ padding: '6px 10px', fontWeight: 600, color: DOC_COLORS.inkSoft }}>
                Total Copies
              </td>
              <td style={{ ...MONO_STYLE, padding: '6px 10px', textAlign: 'right', fontWeight: 600 }}>
                {job.copies.toLocaleString('en-US')}
              </td>
            </tr>
            <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
              <td style={{ padding: '6px 10px', fontWeight: 600, color: DOC_COLORS.inkSoft }}>
                Unit Cost (per Copy)
              </td>
              <td style={{ ...MONO_STYLE, padding: '6px 10px', textAlign: 'right', fontWeight: 700, color: DOC_COLORS.ink }}>
                {formatGhc(totals.unitCost)}
              </td>
            </tr>
            <tr style={{ backgroundColor: DOC_COLORS.brand, color: DOC_COLORS.white }}>
              <td style={{ padding: '8px 10px', fontWeight: 700, letterSpacing: '0.04em', border: 'none' }}>
                TOTAL ESTIMATE
              </td>
              <td style={{ ...MONO_STYLE, padding: '8px 10px', textAlign: 'right', fontWeight: 700, fontSize: '12.5px', border: 'none' }}>
                {formatGhc(totals.totalAmount)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DocNotesAndBanner includeEstimateDisclaimer={true} />
    </article>
  );
}

export function InvoicePreview({ state }: { state: AppState }) {
  const { branding, meta, customer, job, invoice } = state;
  const totals = calcInvoiceTotals(
    invoice.mainItems,
    invoice.adjustments,
    invoice.otherItems
  );

  // Pad table rows subtly so the invoice looks crisp & balanced on A4
  const minMainRows = Math.max(invoice.mainItems.length, 4);
  const minOtherRows = Math.max(invoice.otherItems.length, 2);

  return (
    <article data-pdf-sheet="true" style={A4_SHEET_STYLE}>
      <DocHeader branding={branding} jobNo={meta.jobNo} />

      {/* Right / Left Info Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          gap: '18px',
          border: `1.5px solid ${DOC_COLORS.border}`,
          padding: '10px 12px',
          marginBottom: '12px',
          backgroundColor: DOC_COLORS.surfaceAlt,
        }}
      >
        <div>
          <InfoGridRow label="Customer:" value={customer.name} />
          <InfoGridRow label="Address:" value={customer.address} />
          <InfoGridRow label="Tel:" value={customer.tel} />
        </div>
        <div>
          <InfoGridRow label="Invoice No.:" value={meta.invoiceNo} />
          <InfoGridRow label="Date:" value={formatDisplayDate(meta.date)} />
          <InfoGridRow label="Job No.:" value={meta.jobNo} />
        </div>
      </div>

      <DocBanner title="INVOICE" />

      <JobDescriptionBox
        items={[
          { label: 'Job Name', value: job.jobName },
          { label: 'Size', value: job.size },
          { label: 'No. of Pages', value: job.pages },
          { label: 'Material', value: job.material },
          { label: 'Colours', value: job.colours },
          { label: 'Finishing', value: job.finishing },
        ]}
      />

      {/* Main Line Items Table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: `1.5px solid ${DOC_COLORS.border}`,
          marginBottom: '10px',
          fontSize: '10.5px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: DOC_COLORS.ink, color: DOC_COLORS.white }}>
            <th style={{ padding: '6px 9px', width: '82px', textAlign: 'right', borderRight: '1px solid #334155', fontWeight: 700 }}>
              QUANTITY
            </th>
            <th style={{ padding: '6px 9px', textAlign: 'left', borderRight: '1px solid #334155', fontWeight: 700 }}>
              DESCRIPTION
            </th>
            <th style={{ padding: '6px 9px', width: '112px', textAlign: 'right', borderRight: '1px solid #334155', fontWeight: 700 }}>
              UNIT PRICE
            </th>
            <th style={{ padding: '6px 9px', width: '122px', textAlign: 'right', fontWeight: 700 }}>
              AMOUNT
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: minMainRows }).map((_, idx) => {
            const item = invoice.mainItems[idx];
            return (
              <tr
                key={item ? item.id : `empty-main-${idx}`}
                style={{
                  borderBottom: `1px solid ${DOC_COLORS.borderSoft}`,
                  height: '28px',
                }}
              >
                <td style={{ ...MONO_STYLE, padding: '6px 9px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                  {item ? item.quantity.toLocaleString('en-US') : ''}
                </td>
                <td style={{ padding: '6px 9px', borderRight: `1px solid ${DOC_COLORS.borderSoft}`, color: DOC_COLORS.ink }}>
                  {item ? item.description : ''}
                </td>
                <td style={{ ...MONO_STYLE, padding: '6px 9px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                  {item ? formatPlainNumber(item.unitPrice) : ''}
                </td>
                <td style={{ ...MONO_STYLE, padding: '6px 9px', textAlign: 'right', fontWeight: item ? 600 : 400 }}>
                  {item ? formatPlainNumber(item.quantity * item.unitPrice) : ''}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals Breakdown + Comments */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.15fr 1fr',
          gap: '16px',
          marginBottom: '14px',
        }}
      >
        <div
          style={{
            border: `1.5px solid ${DOC_COLORS.borderSoft}`,
            padding: '8px 11px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.08em', color: DOC_COLORS.ink, marginBottom: '4px' }}>
            COMMENTS
          </div>
          <div style={{ fontSize: '10px', lineHeight: '1.5', color: DOC_COLORS.inkSoft, whiteSpace: 'pre-wrap' }}>
            {invoice.comments || '—'}
          </div>
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: `1.5px solid ${DOC_COLORS.border}`,
            fontSize: '10.5px',
          }}
        >
          <tbody>
            {[
              {
                label: 'Subtotal',
                value: formatGhc(totals.mainSubtotal),
              },
              {
                label: `Discount (${invoice.adjustments.discountPercent}%)`,
                value: totals.discountAmount > 0 ? `-${formatGhc(totals.discountAmount)}` : formatGhc(0),
              },
              { label: 'Transport', value: formatGhc(invoice.adjustments.transport) },
              { label: 'Other Add.', value: formatGhc(invoice.adjustments.otherAdd) },
              {
                label: 'Payments',
                value:
                  invoice.adjustments.payments > 0
                    ? `-${formatGhc(invoice.adjustments.payments)}`
                    : formatGhc(0),
              },
            ].map((row) => (
              <tr key={row.label} style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
                <td style={{ padding: '4.5px 10px', color: DOC_COLORS.inkSoft, fontWeight: 500 }}>
                  {row.label}
                </td>
                <td style={{ ...MONO_STYLE, padding: '4.5px 10px', textAlign: 'right', fontWeight: 600 }}>
                  {row.value}
                </td>
              </tr>
            ))}
            <tr style={{ backgroundColor: DOC_COLORS.brandLight }}>
              <td style={{ padding: '6px 10px', fontWeight: 700, color: DOC_COLORS.ink }}>
                TOTAL
              </td>
              <td style={{ ...MONO_STYLE, padding: '6px 10px', textAlign: 'right', fontWeight: 700, color: DOC_COLORS.brand }}>
                {formatGhc(totals.mainTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* OTHERS Table */}
      <div style={{ marginBottom: '12px' }}>
        <div
          style={{
            backgroundColor: DOC_COLORS.surfaceAlt,
            border: `1.5px solid ${DOC_COLORS.border}`,
            borderBottom: 'none',
            padding: '4px 9px',
            fontSize: '9.5px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: DOC_COLORS.ink,
          }}
        >
          OTHERS
        </div>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: `1.5px solid ${DOC_COLORS.border}`,
            fontSize: '10.5px',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#334155', color: DOC_COLORS.white }}>
              <th style={{ padding: '5px 9px', width: '82px', textAlign: 'right', borderRight: '1px solid #475569', fontWeight: 700 }}>
                QUANTITY
              </th>
              <th style={{ padding: '5px 9px', textAlign: 'left', borderRight: '1px solid #475569', fontWeight: 700 }}>
                DESCRIPTION
              </th>
              <th style={{ padding: '5px 9px', width: '112px', textAlign: 'right', borderRight: '1px solid #475569', fontWeight: 700 }}>
                UNIT PRICE
              </th>
              <th style={{ padding: '5px 9px', width: '122px', textAlign: 'right', fontWeight: 700 }}>
                AMOUNT
              </th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: minOtherRows }).map((_, idx) => {
              const item = invoice.otherItems[idx];
              return (
                <tr
                  key={item ? item.id : `empty-oth-${idx}`}
                  style={{
                    borderBottom: `1px solid ${DOC_COLORS.borderSoft}`,
                    height: '26px',
                  }}
                >
                  <td style={{ ...MONO_STYLE, padding: '5px 9px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                    {item ? item.quantity.toLocaleString('en-US') : ''}
                  </td>
                  <td style={{ padding: '5px 9px', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                    {item ? item.description : ''}
                  </td>
                  <td style={{ ...MONO_STYLE, padding: '5px 9px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                    {item ? formatPlainNumber(item.unitPrice) : ''}
                  </td>
                  <td style={{ ...MONO_STYLE, padding: '5px 9px', textAlign: 'right', fontWeight: item ? 600 : 400 }}>
                    {item ? formatPlainNumber(item.quantity * item.unitPrice) : ''}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* GRAND TOTAL */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minWidth: '300px',
            backgroundColor: DOC_COLORS.brand,
            color: DOC_COLORS.white,
            padding: '9px 14px',
            border: `1.5px solid ${DOC_COLORS.ink}`,
          }}
        >
          <span
            style={{
              fontFamily: '"Bricolage Grotesque", sans-serif',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            GRAND TOTAL
          </span>
          <span style={{ ...MONO_STYLE, fontSize: '15px', fontWeight: 700 }}>
            {formatGhc(totals.grandTotal)}
          </span>
        </div>
      </div>

      <DocNotesAndBanner includeEstimateDisclaimer={true} />
    </article>
  );
}

export function BookQuotationPreview({ state }: { state: AppState }) {
  const { branding, meta, customer, job, book } = state;
  const calc = calcBookQuotation(book);

  return (
    <article data-pdf-sheet="true" style={A4_SHEET_STYLE}>
      <DocHeader branding={branding} jobNo={meta.jobNo} />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          gap: '18px',
          border: `1.5px solid ${DOC_COLORS.border}`,
          padding: '10px 12px',
          marginBottom: '12px',
          backgroundColor: DOC_COLORS.surfaceAlt,
        }}
      >
        <div>
          <InfoGridRow label="Customer:" value={customer.name} />
          <InfoGridRow label="Address:" value={customer.address} />
          <InfoGridRow label="Tel:" value={customer.tel} />
        </div>
        <div>
          <InfoGridRow label="Quotation No.:" value={meta.quotationNo} />
          <InfoGridRow label="Date:" value={formatDisplayDate(meta.date)} />
          <InfoGridRow label="Book Size:" value={book.bookSize} />
        </div>
      </div>

      <DocBanner title="QUOTATION" />

      <JobDescriptionBox
        items={[
          { label: 'Job Name', value: job.jobName },
          { label: 'Book Size', value: book.bookSize },
          { label: 'Total Pages', value: `${book.totalPages} Pages` },
          { label: 'Material', value: job.material },
          { label: 'Origination', value: job.origination },
          { label: 'Colours', value: job.colours },
          { label: 'Finishing', value: job.finishing },
          { label: 'Copies', value: book.copies.toLocaleString('en-US') },
        ]}
      />

      {/* Costing Table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: `1.5px solid ${DOC_COLORS.border}`,
          marginBottom: '14px',
          fontSize: '10.5px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: DOC_COLORS.ink, color: DOC_COLORS.white }}>
            <th style={{ padding: '7px 10px', textAlign: 'left', borderRight: '1px solid #334155', fontWeight: 700 }}>
              COSTING ITEM
            </th>
            <th style={{ padding: '7px 10px', width: '90px', textAlign: 'right', borderRight: '1px solid #334155', fontWeight: 700 }}>
              QUANTITY
            </th>
            <th style={{ padding: '7px 10px', width: '115px', textAlign: 'right', borderRight: '1px solid #334155', fontWeight: 700 }}>
              RATE (GH¢)
            </th>
            <th style={{ padding: '7px 10px', width: '125px', textAlign: 'right', fontWeight: 700 }}>
              AMOUNT (GH¢)
            </th>
          </tr>
        </thead>
        <tbody>
          {calc.rows.map((row) => {
            const isInactiveBinding = row.key.startsWith('binding') && !row.active;
            return (
              <tr
                key={row.key}
                style={{
                  borderBottom: `1px solid ${DOC_COLORS.borderSoft}`,
                  backgroundColor:
                    row.key.startsWith('binding') && row.active
                      ? DOC_COLORS.brandLight
                      : DOC_COLORS.white,
                  color: isInactiveBinding ? '#94A3B8' : DOC_COLORS.ink,
                }}
              >
                <td style={{ padding: '7px 10px', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                  {row.description}
                </td>
                <td style={{ ...MONO_STYLE, padding: '7px 10px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                  {row.qty.toLocaleString('en-US')}
                </td>
                <td style={{ ...MONO_STYLE, padding: '7px 10px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                  {formatPlainNumber(row.unitPrice)}
                </td>
                <td style={{ ...MONO_STYLE, padding: '7px 10px', textAlign: 'right', fontWeight: row.amount > 0 ? 600 : 400 }}>
                  {formatPlainNumber(row.amount)}
                </td>
              </tr>
            );
          })}
          {book.extraRows.map((extra) => (
            <tr key={extra.id} style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
              <td style={{ padding: '7px 10px', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                {extra.description || 'Additional Option'}
              </td>
              <td style={{ ...MONO_STYLE, padding: '7px 10px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                {extra.quantity.toLocaleString('en-US')}
              </td>
              <td style={{ ...MONO_STYLE, padding: '7px 10px', textAlign: 'right', borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
                {formatPlainNumber(extra.unitPrice)}
              </td>
              <td style={{ ...MONO_STYLE, padding: '7px 10px', textAlign: 'right', fontWeight: 600 }}>
                {formatPlainNumber(extra.quantity * extra.unitPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary & Comments */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.15fr 1fr',
          gap: '16px',
          marginBottom: '12px',
        }}
      >
        <div style={{ border: `1.5px solid ${DOC_COLORS.borderSoft}`, padding: '9px 11px' }}>
          <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.08em', color: DOC_COLORS.ink, marginBottom: '4px' }}>
            COMMENTS
          </div>
          <div style={{ fontSize: '10px', lineHeight: '1.5', color: DOC_COLORS.inkSoft, whiteSpace: 'pre-wrap' }}>
            {book.comments || '—'}
          </div>
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: `1.5px solid ${DOC_COLORS.border}`,
            fontSize: '11px',
          }}
        >
          <tbody>
            <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
              <td style={{ padding: '7px 11px', fontWeight: 600, color: DOC_COLORS.inkSoft }}>
                Unit Cost (per Book)
              </td>
              <td style={{ ...MONO_STYLE, padding: '7px 11px', textAlign: 'right', fontWeight: 700, color: DOC_COLORS.ink }}>
                {formatGhc(calc.unitCost)}
              </td>
            </tr>
            <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
              <td style={{ padding: '7px 11px', fontWeight: 600, color: DOC_COLORS.inkSoft }}>
                Copies
              </td>
              <td style={{ ...MONO_STYLE, padding: '7px 11px', textAlign: 'right', fontWeight: 600 }}>
                {book.copies.toLocaleString('en-US')}
              </td>
            </tr>
            <tr style={{ backgroundColor: DOC_COLORS.brand, color: DOC_COLORS.white }}>
              <td style={{ padding: '9px 11px', fontWeight: 700, letterSpacing: '0.05em', border: 'none' }}>
                TOTAL QUOTATION
              </td>
              <td style={{ ...MONO_STYLE, padding: '9px 11px', textAlign: 'right', fontWeight: 700, fontSize: '13.5px', border: 'none' }}>
                {formatGhc(calc.totalQuotation)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 70% Deposit quick reference */}
      <div
        style={{
          border: `1px solid ${DOC_COLORS.borderSoft}`,
          backgroundColor: DOC_COLORS.brandLight,
          padding: '7px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '10px',
          marginBottom: '8px',
        }}
      >
        <span style={{ color: DOC_COLORS.ink, fontWeight: 600 }}>
          70% Required Deposit to Commence Production
        </span>
        <span style={{ ...MONO_STYLE, fontWeight: 700, color: DOC_COLORS.brand, fontSize: '11.5px' }}>
          {formatGhc(calc.totalQuotation * 0.7)}
        </span>
      </div>

      <DocNotesAndBanner includeEstimateDisclaimer={true} />
    </article>
  );
}

export function ReceiptPreview({ state }: { state: AppState }) {
  const { branding, meta, customer, receipt } = state;
  const calc = calcReceiptTotals(receipt);

  return (
    <article data-pdf-sheet="true" style={A4_SHEET_STYLE}>
      <DocHeader branding={branding} jobNo={meta.jobNo} />

      <DocBanner title="OFFICIAL RECEIPT" />

      {/* Receipt Meta & Customer */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          gap: '16px',
          marginBottom: '18px',
        }}
      >
        <div
          style={{
            border: `1.5px solid ${DOC_COLORS.border}`,
            padding: '11px 13px',
            backgroundColor: DOC_COLORS.surfaceAlt,
          }}
        >
          <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em', color: DOC_COLORS.brand, marginBottom: '6px' }}>
            RECEIVED FROM
          </div>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: DOC_COLORS.ink, marginBottom: '4px' }}>
            {customer.name || '—'}
          </div>
          <div style={{ fontSize: '10.5px', color: DOC_COLORS.inkSoft, lineHeight: '1.5' }}>
            <div><strong>Address:</strong> {customer.address || '—'}</div>
            <div><strong>Tel:</strong> {customer.tel || '—'}</div>
          </div>
        </div>

        <div
          style={{
            border: `1.5px solid ${DOC_COLORS.border}`,
            padding: '11px 13px',
          }}
        >
          <InfoGridRow label="Receipt No.:" value={meta.receiptNo} />
          <InfoGridRow label="Date:" value={formatDisplayDate(meta.date)} />
          <InfoGridRow label="Invoice Ref No.:" value={receipt.invoiceRefNo} />
          <InfoGridRow label="Job No.:" value={meta.jobNo} />
        </div>
      </div>

      {/* Big Amount Paid Callout */}
      <div
        style={{
          border: `1.5px solid ${DOC_COLORS.brand}`,
          backgroundColor: DOC_COLORS.brandLight,
          padding: '14px 18px',
          marginBottom: '18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.1em', color: DOC_COLORS.brand, marginBottom: '4px' }}>
            SUM OF (IN WORDS)
          </div>
          <div
            style={{
              fontSize: '12.5px',
              fontWeight: 600,
              fontStyle: 'italic',
              color: DOC_COLORS.ink,
              lineHeight: '1.45',
            }}
          >
            {calc.amountInWords}
          </div>
        </div>
        <div
          style={{
            backgroundColor: DOC_COLORS.ink,
            color: DOC_COLORS.white,
            padding: '10px 16px',
            flexShrink: 0,
            textAlign: 'right',
          }}
        >
          <div style={{ fontSize: '9px', letterSpacing: '0.1em', color: '#CBD5E1', marginBottom: '2px' }}>
            AMOUNT PAID
          </div>
          <div style={{ ...MONO_STYLE, fontSize: '19px', fontWeight: 700 }}>
            {formatGhc(receipt.amountPaid)}
          </div>
        </div>
      </div>

      {/* Payment Details Table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: `1.5px solid ${DOC_COLORS.border}`,
          marginBottom: '20px',
          fontSize: '11px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: DOC_COLORS.ink, color: DOC_COLORS.white }}>
            <th colSpan={2} style={{ textAlign: 'left', padding: '7px 12px', fontSize: '10px', letterSpacing: '0.1em', fontWeight: 700 }}>
              PAYMENT DETAILS
            </th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
            <td style={{ padding: '9px 12px', width: '210px', fontWeight: 700, backgroundColor: DOC_COLORS.surfaceAlt, borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
              Payment Method
            </td>
            <td style={{ padding: '9px 12px', color: DOC_COLORS.ink }}>
              {receipt.paymentMethod}
              {receipt.transactionRef ? `  (Ref: ${receipt.transactionRef})` : ''}
            </td>
          </tr>
          <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
            <td style={{ padding: '9px 12px', fontWeight: 700, backgroundColor: DOC_COLORS.surfaceAlt, borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
              Payment Type
            </td>
            <td style={{ padding: '9px 12px', color: DOC_COLORS.ink, fontWeight: 600 }}>
              {receipt.paymentType}
            </td>
          </tr>
          <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
            <td style={{ padding: '9px 12px', fontWeight: 700, backgroundColor: DOC_COLORS.surfaceAlt, borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
              Being Payment For
            </td>
            <td style={{ padding: '9px 12px', color: DOC_COLORS.ink }}>
              {receipt.beingPaymentFor || '—'}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '9px 12px', fontWeight: 700, backgroundColor: DOC_COLORS.surfaceAlt, borderRight: `1px solid ${DOC_COLORS.borderSoft}` }}>
              Notes / Remarks
            </td>
            <td style={{ padding: '9px 12px', color: DOC_COLORS.inkSoft }}>
              {receipt.notes || '—'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Summary Box */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '26px' }}>
        <table
          style={{
            width: '360px',
            borderCollapse: 'collapse',
            border: `1.5px solid ${DOC_COLORS.border}`,
            fontSize: '11px',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: DOC_COLORS.surfaceAlt, borderBottom: `1.5px solid ${DOC_COLORS.border}` }}>
              <th colSpan={2} style={{ textAlign: 'left', padding: '6px 12px', fontSize: '9.5px', letterSpacing: '0.1em', color: DOC_COLORS.ink }}>
                ACCOUNT SUMMARY
              </th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
              <td style={{ padding: '7px 12px', color: DOC_COLORS.inkSoft }}>Total Invoice Amount</td>
              <td style={{ ...MONO_STYLE, padding: '7px 12px', textAlign: 'right', fontWeight: 600 }}>
                {formatGhc(receipt.totalInvoiceAmount)}
              </td>
            </tr>
            <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}` }}>
              <td style={{ padding: '7px 12px', color: DOC_COLORS.inkSoft }}>Previous Payments</td>
              <td style={{ ...MONO_STYLE, padding: '7px 12px', textAlign: 'right', fontWeight: 600 }}>
                {formatGhc(receipt.previousPayments)}
              </td>
            </tr>
            <tr style={{ borderBottom: `1px solid ${DOC_COLORS.borderSoft}`, backgroundColor: DOC_COLORS.brandLight }}>
              <td style={{ padding: '7px 12px', fontWeight: 700, color: DOC_COLORS.brand }}>Amount Paid Now</td>
              <td style={{ ...MONO_STYLE, padding: '7px 12px', textAlign: 'right', fontWeight: 700, color: DOC_COLORS.brand }}>
                {formatGhc(receipt.amountPaid)}
              </td>
            </tr>
            <tr style={{ backgroundColor: DOC_COLORS.ink, color: DOC_COLORS.white }}>
              <td style={{ padding: '9px 12px', fontWeight: 700, letterSpacing: '0.04em', border: 'none' }}>
                Balance Remaining
              </td>
              <td style={{ ...MONO_STYLE, padding: '9px 12px', textAlign: 'right', fontWeight: 700, fontSize: '13px', border: 'none' }}>
                {formatGhc(calc.balanceRemaining)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Signatures */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '48px',
          marginTop: 'auto',
          marginBottom: '26px',
          paddingTop: '18px',
        }}
      >
        <div>
          <div style={{ height: '58px', display: 'flex', alignItems: 'flex-end', paddingBottom: '4px' }} />
          <div style={{ borderTop: `1.5px solid ${DOC_COLORS.ink}`, paddingTop: '6px' }}>
            <div style={{ fontSize: '10.5px', fontWeight: 700, color: DOC_COLORS.ink }}>
              Customer Signature
            </div>
            <div style={{ fontSize: '9.5px', color: DOC_COLORS.muted, marginTop: '1px' }}>
              {customer.name || 'Client Representative'}
            </div>
          </div>
        </div>

        <div>
          <div style={{ height: '58px', display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start', paddingBottom: '4px' }}>
            {branding.signatureDataUrl ? (
              <img
                src={branding.signatureDataUrl}
                alt="Authorized signature"
                referrerPolicy="no-referrer"
                style={{ maxHeight: '54px', maxWidth: '190px', objectFit: 'contain' }}
              />
            ) : null}
          </div>
          <div style={{ borderTop: `1.5px solid ${DOC_COLORS.ink}`, paddingTop: '6px' }}>
            <div style={{ fontSize: '10.5px', fontWeight: 700, color: DOC_COLORS.ink }}>
              Manager / Authorized Signature
            </div>
            <div style={{ fontSize: '9.5px', color: DOC_COLORS.muted, marginTop: '1px' }}>
              {receipt.receivedBy || 'For: kromZURUS'}
            </div>
          </div>
        </div>
      </div>

      <DocNotesAndBanner includeEstimateDisclaimer={false} />
    </article>
  );
}
