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
  DocFooterBanner,
  DocHeader,
  DocNotesBlock,
  DocSectionHeading,
  MONO_STYLE,
  SERIF_FONT,
  TABLE_HEADER_ROW_STYLE,
  UnderlinedField,
} from './DocChrome';

/** Exact two-column Job Description layout with centered left serif label, vertical rule, and underlined rows */
function JobDescriptionLines({
  items,
}: {
  items: Array<{ label: string; value: string }>;
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '170px 1fr',
        alignItems: 'stretch',
        marginBottom: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          fontFamily: SERIF_FONT,
          fontSize: '13.5px',
          fontWeight: 700,
          color: DOC_COLORS.black,
          paddingRight: '12px',
        }}
      >
        Job Description
      </div>

      <div
        style={{
          borderLeft: `1.3px solid ${DOC_COLORS.black}`,
          paddingLeft: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
        }}
      >
        {items.map((item) => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              fontSize: '11.5px',
              lineHeight: '1.35',
            }}
          >
            <span
              style={{
                fontFamily: SERIF_FONT,
                width: '128px',
                flexShrink: 0,
                color: DOC_COLORS.black,
              }}
            >
              {item.label}:
            </span>
            <span
              style={{
                flex: 1,
                borderBottom: `1.1px solid ${DOC_COLORS.black}`,
                paddingBottom: '1px',
                paddingLeft: '3px',
                minHeight: '15px',
                color: DOC_COLORS.inkSoft,
              }}
            >
              {item.value || ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Shared Customer & Doc Meta block with underlined serif fields */
function CustomerMetaLines({
  docNoLabel,
  docNoValue,
  dateValue,
  customerLabel = 'Customer:',
  customerName,
  address,
  tel,
}: {
  docNoLabel: string;
  docNoValue: string;
  dateValue: string;
  customerLabel?: string;
  customerName: string;
  address: string;
  tel: string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '6px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          columnGap: '48px',
        }}
      >
        <UnderlinedField
          label={docNoLabel}
          value={docNoValue}
          labelWidth="118px"
          mono={true}
        />
        <UnderlinedField
          label="Date:"
          value={formatDisplayDate(dateValue)}
          labelWidth="52px"
        />
      </div>
      <UnderlinedField label={customerLabel} value={customerName} labelWidth="118px" />
      <UnderlinedField label="Address:" value={address} labelWidth="118px" />
      <UnderlinedField label="Tel:" value={tel} labelWidth="118px" />
    </div>
  );
}

/** Exact match to uploaded Kromzurus_Invoice_Template__1__ae68ec4a.pdf */
export function InvoicePreview({ state }: { state: AppState }) {
  const { branding, meta, customer, job, invoice } = state;
  const totals = calcInvoiceTotals(
    invoice.mainItems,
    invoice.adjustments,
    invoice.otherItems
  );

  const mainRowCount = Math.max(invoice.mainItems.length, 3);
  const otherRowCount = Math.max(invoice.otherItems.length, 4);

  return (
    <article data-pdf-sheet="true" style={A4_SHEET_STYLE}>
      <DocHeader branding={branding} jobNo={meta.jobNo} />

      <CustomerMetaLines
        docNoLabel="Invoice No.:"
        docNoValue={meta.invoiceNo}
        dateValue={meta.date}
        customerName={customer.name}
        address={customer.address}
        tel={customer.tel}
      />

      <DocSectionHeading title="INVOICE" marginTop="10px" marginBottom="10px" />

      <JobDescriptionLines
        items={[
          { label: 'Job Name', value: job.jobName },
          { label: 'Size', value: job.size },
          { label: 'Number of Pages', value: job.pages },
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
          marginBottom: '10px',
          fontSize: '11px',
        }}
      >
        <thead>
          <tr style={TABLE_HEADER_ROW_STYLE}>
            <th style={{ padding: '4px 8px', width: '105px', textAlign: 'left', fontWeight: 700, fontSize: '10.5px' }}>
              QUANTITY
            </th>
            <th style={{ padding: '4px 8px', textAlign: 'left', fontWeight: 700, fontSize: '10.5px' }}>
              DESCRIPTION
            </th>
            <th style={{ padding: '4px 8px', width: '110px', textAlign: 'right', fontWeight: 700, fontSize: '10.5px' }}>
              UNIT PRICE
            </th>
            <th style={{ padding: '4px 8px', width: '115px', textAlign: 'right', fontWeight: 700, fontSize: '10.5px' }}>
              AMOUNT
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: mainRowCount }).map((_, idx) => {
            const item = invoice.mainItems[idx];
            return (
              <tr key={item ? item.id : `empty-main-${idx}`} style={{ height: '23px' }}>
                <td style={{ ...MONO_STYLE, padding: '3px 8px', textAlign: 'left', fontSize: '11px' }}>
                  {item ? item.quantity.toLocaleString('en-US') : ''}
                </td>
                <td style={{ padding: '3px 8px', color: DOC_COLORS.ink, fontSize: '11px' }}>
                  {item ? item.description : ''}
                </td>
                <td style={{ ...MONO_STYLE, padding: '3px 8px', textAlign: 'right', fontSize: '11px' }}>
                  {item ? formatPlainNumber(item.unitPrice) : ''}
                </td>
                <td style={{ ...MONO_STYLE, padding: '3px 8px', textAlign: 'right', fontSize: '11px', fontWeight: item ? 600 : 400 }}>
                  {item ? formatPlainNumber(item.quantity * item.unitPrice) : ''}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Thick black rule over right side + Discount / Transport / Other Add. / Payments / TOTAL */}
      <div style={{ marginTop: '4px', marginBottom: '2px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '7px' }}>
          <div style={{ width: '58%', height: '2.5px', backgroundColor: DOC_COLORS.black }} />
        </div>

        <div style={{ paddingLeft: '32%', paddingRight: '4px' }}>
          {[
            {
              label: 'Discount %',
              mid:
                invoice.adjustments.discountPercent > 0
                  ? `${invoice.adjustments.discountPercent}%`
                  : '',
              right:
                totals.discountAmount > 0 ? `-${formatPlainNumber(totals.discountAmount)}` : '',
            },
            {
              label: 'Transport',
              mid: '',
              right:
                invoice.adjustments.transport > 0
                  ? formatPlainNumber(invoice.adjustments.transport)
                  : '',
            },
            {
              label: 'Other Add.',
              mid: '',
              right:
                invoice.adjustments.otherAdd > 0
                  ? formatPlainNumber(invoice.adjustments.otherAdd)
                  : '',
            },
            {
              label: 'Payments',
              mid: '',
              right:
                invoice.adjustments.payments > 0
                  ? `-${formatPlainNumber(invoice.adjustments.payments)}`
                  : '',
            },
          ].map((row) => (
            <div
              key={row.label}
              style={{
                display: 'grid',
                gridTemplateColumns: '115px 96px 1fr',
                alignItems: 'baseline',
                marginBottom: '4px',
                fontSize: '11.5px',
              }}
            >
              <span style={{ fontWeight: 700, color: DOC_COLORS.black }}>{row.label}</span>
              <span
                style={{
                  borderBottom: `1.1px solid ${DOC_COLORS.black}`,
                  minHeight: '14px',
                  textAlign: 'center',
                  fontSize: '10.5px',
                  ...MONO_STYLE,
                }}
              >
                {row.mid}
              </span>
              <span style={{ ...MONO_STYLE, textAlign: 'right', fontSize: '11.5px', fontWeight: 500 }}>
                {row.right}
              </span>
            </div>
          ))}

          {/* TOTAL row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '115px 96px 1fr',
              alignItems: 'baseline',
              marginTop: '12px',
              marginBottom: '5px',
              fontSize: '12.5px',
            }}
          >
            <span style={{ fontWeight: 800, color: DOC_COLORS.black }}>TOTAL</span>
            <span />
            <span style={{ ...MONO_STYLE, textAlign: 'right', fontWeight: 700 }}>
              {formatGhc(totals.mainTotal)}
            </span>
          </div>
        </div>

        {/* Full-width bottom rule under TOTAL */}
        <div style={{ height: '1.3px', backgroundColor: DOC_COLORS.black, marginBottom: '12px' }} />
      </div>

      {/* Iconic lavender NOTE + Comments block */}
      <DocNotesBlock customComments={invoice.comments} includeEstimateDisclaimer={true} />

      {/* OTHERS Section */}
      <DocSectionHeading title="OTHERS" size="22px" marginTop="4px" marginBottom="8px" />

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '11px',
          marginBottom: 'auto',
        }}
      >
        <thead>
          <tr style={TABLE_HEADER_ROW_STYLE}>
            <th style={{ padding: '4px 8px', width: '105px', textAlign: 'left', fontWeight: 700, fontSize: '10.5px' }}>
              QUANTITY
            </th>
            <th style={{ padding: '4px 8px', textAlign: 'left', fontWeight: 700, fontSize: '10.5px' }}>
              DESCRIPTION
            </th>
            <th style={{ padding: '4px 8px', width: '110px', textAlign: 'right', fontWeight: 700, fontSize: '10.5px' }}>
              UNIT PRICE
            </th>
            <th style={{ padding: '4px 8px', width: '115px', textAlign: 'right', fontWeight: 700, fontSize: '10.5px' }}>
              AMOUNT
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: otherRowCount }).map((_, idx) => {
            const item = invoice.otherItems[idx];
            return (
              <tr key={item ? item.id : `empty-oth-${idx}`} style={{ height: '24px' }}>
                <td style={{ ...MONO_STYLE, padding: '3px 8px', textAlign: 'left' }}>
                  {item ? item.quantity.toLocaleString('en-US') : ''}
                </td>
                <td style={{ padding: '3px 8px', color: DOC_COLORS.ink }}>
                  {item ? item.description : ''}
                </td>
                <td style={{ ...MONO_STYLE, padding: '3px 8px', textAlign: 'right' }}>
                  {item ? formatPlainNumber(item.unitPrice) : ''}
                </td>
                <td style={{ ...MONO_STYLE, padding: '3px 8px', textAlign: 'right', fontWeight: item ? 600 : 400 }}>
                  {item ? formatPlainNumber(item.quantity * item.unitPrice) : ''}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Double-ruled GRAND TOTAL bar + Lavender footer */}
      <div style={{ marginTop: '18px' }}>
        <div
          style={{
            borderTop: `1.8px solid ${DOC_COLORS.black}`,
            borderBottom: `1.3px solid ${DOC_COLORS.black}`,
            padding: '6px 8px',
            marginBottom: '16px',
            display: 'grid',
            gridTemplateColumns: '32% 1fr 160px',
            alignItems: 'center',
          }}
        >
          <span />
          <span
            style={{
              fontWeight: 800,
              fontSize: '13px',
              letterSpacing: '0.02em',
              color: DOC_COLORS.black,
            }}
          >
            GRAND TOTAL
          </span>
          <span
            style={{
              ...MONO_STYLE,
              textAlign: 'right',
              fontWeight: 700,
              fontSize: '13.5px',
              color: DOC_COLORS.black,
            }}
          >
            {formatGhc(totals.grandTotal)}
          </span>
        </div>

        <DocFooterBanner />
      </div>
    </article>
  );
}

/** Commercial Estimate (Costing Sheet) styled in exact harmony with the kromZURUS PDF template */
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

      <CustomerMetaLines
        docNoLabel="Estimate No.:"
        docNoValue={meta.estimateNo}
        dateValue={meta.date}
        customerName={customer.name}
        address={customer.address}
        tel={customer.tel}
      />

      <DocSectionHeading title="ESTIMATE" size="24px" marginTop="8px" marginBottom="8px" />

      <JobDescriptionLines
        items={[
          { label: 'Job Name', value: job.jobName },
          { label: 'Size', value: job.size },
          { label: 'Number of Pages', value: job.pages },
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
          marginBottom: '8px',
          fontSize: '9.5px',
        }}
      >
        <thead>
          <tr style={TABLE_HEADER_ROW_STYLE}>
            <th style={{ textAlign: 'left', padding: '4px 6px', fontWeight: 700, fontSize: '9.5px' }}>
              DESCRIPTION
            </th>
            <th style={{ textAlign: 'right', padding: '4px 6px', width: '68px', fontWeight: 700, fontSize: '9.5px', whiteSpace: 'nowrap' }}>
              QUANTITY
            </th>
            <th style={{ textAlign: 'right', padding: '4px 6px', width: '106px', fontWeight: 700, fontSize: '9.5px', whiteSpace: 'nowrap' }}>
              UNIT PRICE (GH¢)
            </th>
            <th style={{ textAlign: 'right', padding: '4px 6px', width: '100px', fontWeight: 700, fontSize: '9.5px', whiteSpace: 'nowrap' }}>
              AMOUNT (GH¢)
            </th>
            <th style={{ textAlign: 'right', padding: '4px 6px', width: '74px', fontWeight: 700, fontSize: '9.5px', whiteSpace: 'nowrap' }}>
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
                    backgroundColor: DOC_COLORS.lavenderSoft,
                    borderTop: `1px solid ${DOC_COLORS.black}`,
                    borderBottom: `1px solid ${DOC_COLORS.lineSoft}`,
                  }}
                >
                  <td
                    colSpan={3}
                    style={{
                      padding: '2.5px 6px',
                      fontWeight: 700,
                      fontSize: '9px',
                      letterSpacing: '0.06em',
                      color: DOC_COLORS.black,
                    }}
                  >
                    {section.title}
                  </td>
                  <td
                    style={{
                      ...MONO_STYLE,
                      textAlign: 'right',
                      padding: '2.5px 6px',
                      fontWeight: 700,
                      fontSize: '9px',
                    }}
                  >
                    {formatPlainNumber(secTotal.amount)}
                  </td>
                  <td
                    style={{
                      ...MONO_STYLE,
                      textAlign: 'right',
                      padding: '2.5px 6px',
                      fontSize: '9px',
                      color: DOC_COLORS.muted,
                    }}
                  >
                    {formatPlainNumber(secTotal.perCopy, 3)}
                  </td>
                </tr>
                {rowsToRender.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '2.5px 6px', fontSize: '8.75px', color: '#777777', fontStyle: 'italic' }}>
                      No active items in {section.title}
                    </td>
                  </tr>
                ) : (
                  rowsToRender.map((row) => {
                    const calc = calcCostingRow(row, job.copies);
                    return (
                      <tr key={row.id} style={{ borderBottom: '1px solid #EAEAEA' }}>
                        <td style={{ padding: '2.5px 6px', color: DOC_COLORS.ink }}>
                          {row.description}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '2.5px 6px' }}>
                          {formatPlainNumber(row.qty, Number.isInteger(row.qty) ? 0 : 2)}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '2.5px 6px' }}>
                          {formatPlainNumber(row.unitPrice)}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '2.5px 6px' }}>
                          {formatPlainNumber(calc.amount)}
                        </td>
                        <td style={{ ...MONO_STYLE, textAlign: 'right', padding: '2.5px 6px', color: DOC_COLORS.muted }}>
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

      {/* Estimate Totals matching template right-side rule */}
      <div style={{ marginTop: '4px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
          <div style={{ width: '54%', height: '2.2px', backgroundColor: DOC_COLORS.black }} />
        </div>
        <div style={{ paddingLeft: '46%', fontSize: '11px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
            <span style={{ fontWeight: 700 }}>Copies</span>
            <span style={{ ...MONO_STYLE, fontWeight: 600 }}>{job.copies.toLocaleString('en-US')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span style={{ fontWeight: 700 }}>Unit Cost (per Copy)</span>
            <span style={{ ...MONO_STYLE, fontWeight: 700 }}>{formatGhc(totals.unitCost)}</span>
          </div>
        </div>
        <div
          style={{
            borderTop: `1.8px solid ${DOC_COLORS.black}`,
            borderBottom: `1.3px solid ${DOC_COLORS.black}`,
            padding: '5px 6px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingLeft: '46%',
          }}
        >
          <span style={{ fontWeight: 800, fontSize: '12px' }}>TOTAL ESTIMATE</span>
          <span style={{ ...MONO_STYLE, fontWeight: 700, fontSize: '13px' }}>
            {formatGhc(totals.totalAmount)}
          </span>
        </div>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <DocNotesBlock customComments={estimateComments} includeEstimateDisclaimer={true} />
        <DocFooterBanner />
      </div>
    </article>
  );
}

/** Book Quotation styled in exact harmony with the kromZURUS PDF template */
export function BookQuotationPreview({ state }: { state: AppState }) {
  const { branding, meta, customer, job, book } = state;
  const calc = calcBookQuotation(book);

  return (
    <article data-pdf-sheet="true" style={A4_SHEET_STYLE}>
      <DocHeader branding={branding} jobNo={meta.jobNo} />

      <CustomerMetaLines
        docNoLabel="Quotation No.:"
        docNoValue={meta.quotationNo}
        dateValue={meta.date}
        customerName={customer.name}
        address={customer.address}
        tel={customer.tel}
      />

      <DocSectionHeading title="QUOTATION" marginTop="10px" marginBottom="10px" />

      <JobDescriptionLines
        items={[
          { label: 'Job Name', value: job.jobName },
          { label: 'Book Size', value: book.bookSize },
          { label: 'Number of Pages', value: `${book.totalPages} Pages` },
          { label: 'Material', value: job.material },
          { label: 'Colours', value: job.colours },
          { label: 'Finishing', value: job.finishing },
        ]}
      />

      {/* Costing Table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginBottom: '12px',
          fontSize: '11px',
        }}
      >
        <thead>
          <tr style={TABLE_HEADER_ROW_STYLE}>
            <th style={{ padding: '5px 8px', textAlign: 'left', fontWeight: 700, fontSize: '10.5px' }}>
              DESCRIPTION
            </th>
            <th style={{ padding: '5px 8px', width: '90px', textAlign: 'right', fontWeight: 700, fontSize: '10.5px' }}>
              QUANTITY
            </th>
            <th style={{ padding: '5px 8px', width: '110px', textAlign: 'right', fontWeight: 700, fontSize: '10.5px' }}>
              RATE (GH¢)
            </th>
            <th style={{ padding: '5px 8px', width: '120px', textAlign: 'right', fontWeight: 700, fontSize: '10.5px' }}>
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
                  borderBottom: '1px solid #E5E7EB',
                  backgroundColor:
                    row.key.startsWith('binding') && row.active
                      ? DOC_COLORS.lavenderSoft
                      : '#FFFFFF',
                  color: isInactiveBinding ? '#9CA3AF' : DOC_COLORS.ink,
                }}
              >
                <td style={{ padding: '7px 8px' }}>{row.description}</td>
                <td style={{ ...MONO_STYLE, padding: '7px 8px', textAlign: 'right' }}>
                  {row.qty.toLocaleString('en-US')}
                </td>
                <td style={{ ...MONO_STYLE, padding: '7px 8px', textAlign: 'right' }}>
                  {formatPlainNumber(row.unitPrice)}
                </td>
                <td style={{ ...MONO_STYLE, padding: '7px 8px', textAlign: 'right', fontWeight: row.amount > 0 ? 600 : 400 }}>
                  {formatPlainNumber(row.amount)}
                </td>
              </tr>
            );
          })}
          {book.extraRows.map((extra) => (
            <tr key={extra.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
              <td style={{ padding: '7px 8px' }}>{extra.description || 'Additional Option'}</td>
              <td style={{ ...MONO_STYLE, padding: '7px 8px', textAlign: 'right' }}>
                {extra.quantity.toLocaleString('en-US')}
              </td>
              <td style={{ ...MONO_STYLE, padding: '7px 8px', textAlign: 'right' }}>
                {formatPlainNumber(extra.unitPrice)}
              </td>
              <td style={{ ...MONO_STYLE, padding: '7px 8px', textAlign: 'right', fontWeight: 600 }}>
                {formatPlainNumber(extra.quantity * extra.unitPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals right-aligned matching template */}
      <div style={{ marginTop: '6px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
          <div style={{ width: '56%', height: '2.5px', backgroundColor: DOC_COLORS.black }} />
        </div>

        <div style={{ paddingLeft: '44%', paddingRight: '6px', fontSize: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span style={{ fontWeight: 700 }}>Unit Cost (GH¢)</span>
            <span style={{ ...MONO_STYLE, fontWeight: 700 }}>{formatGhc(calc.unitCost)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span style={{ fontWeight: 700 }}>Copies</span>
            <span style={{ ...MONO_STYLE, fontWeight: 600 }}>{book.copies.toLocaleString('en-US')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: DOC_COLORS.muted, fontSize: '11px' }}>
            <span>70% Deposit Required</span>
            <span style={{ ...MONO_STYLE }}>{formatGhc(calc.totalQuotation * 0.7)}</span>
          </div>
        </div>

        <div
          style={{
            borderTop: `1.8px solid ${DOC_COLORS.black}`,
            borderBottom: `1.3px solid ${DOC_COLORS.black}`,
            padding: '7px 8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingLeft: '44%',
          }}
        >
          <span style={{ fontWeight: 800, fontSize: '13px' }}>TOTAL QUOTATION</span>
          <span style={{ ...MONO_STYLE, fontWeight: 700, fontSize: '14px' }}>
            {formatGhc(calc.totalQuotation)}
          </span>
        </div>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <DocNotesBlock customComments={book.comments} includeEstimateDisclaimer={true} />
        <DocFooterBanner />
      </div>
    </article>
  );
}

/** Official Receipt styled in exact harmony with the kromZURUS PDF template */
export function ReceiptPreview({ state }: { state: AppState }) {
  const { branding, meta, customer, receipt } = state;
  const calc = calcReceiptTotals(receipt);

  return (
    <article data-pdf-sheet="true" style={A4_SHEET_STYLE}>
      <DocHeader branding={branding} jobNo={meta.jobNo} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '6px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.35fr 1fr',
            columnGap: '42px',
          }}
        >
          <UnderlinedField
            label="Receipt No.:"
            value={meta.receiptNo}
            labelWidth="118px"
            mono={true}
          />
          <UnderlinedField
            label="Date:"
            value={formatDisplayDate(meta.date)}
            labelWidth="52px"
          />
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.35fr 1fr',
            columnGap: '42px',
          }}
        >
          <UnderlinedField
            label="Invoice Ref:"
            value={receipt.invoiceRefNo}
            labelWidth="118px"
            mono={true}
          />
          <UnderlinedField
            label="Job No.:"
            value={meta.jobNo}
            labelWidth="68px"
            mono={true}
          />
        </div>
        <UnderlinedField label="Received From:" value={customer.name} labelWidth="118px" />
        <UnderlinedField label="Address:" value={customer.address} labelWidth="118px" />
        <UnderlinedField label="Tel:" value={customer.tel} labelWidth="118px" />
      </div>

      <DocSectionHeading title="OFFICIAL RECEIPT" size="25px" marginTop="14px" marginBottom="14px" />

      {/* Amount Paid + Amount in Words band matching template lavender accent */}
      <div
        style={{
          borderTop: `1.5px solid ${DOC_COLORS.black}`,
          borderBottom: `1.5px solid ${DOC_COLORS.black}`,
          backgroundColor: DOC_COLORS.lavenderSoft,
          padding: '13px 14px',
          marginBottom: '18px',
          display: 'grid',
          gridTemplateColumns: '1fr 205px',
          columnGap: '18px',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: '11px', color: DOC_COLORS.black, marginBottom: '3px' }}>
            Amount in Words:
          </div>
          <div
            style={{
              fontSize: '13px',
              fontStyle: 'italic',
              fontWeight: 600,
              color: DOC_COLORS.ink,
              lineHeight: '1.4',
            }}
          >
            {calc.amountInWords}
          </div>
        </div>
        <div
          style={{
            borderLeft: `1.5px solid ${DOC_COLORS.black}`,
            paddingLeft: '16px',
            textAlign: 'right',
          }}
        >
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', color: DOC_COLORS.black, marginBottom: '2px' }}>
            AMOUNT PAID
          </div>
          <div style={{ ...MONO_STYLE, fontSize: '19px', fontWeight: 700, color: DOC_COLORS.black }}>
            {formatGhc(receipt.amountPaid)}
          </div>
        </div>
      </div>

      {/* Payment Details */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '170px 1fr',
          alignItems: 'stretch',
          marginBottom: '22px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontFamily: SERIF_FONT,
            fontSize: '13.5px',
            fontWeight: 700,
            color: DOC_COLORS.black,
            paddingRight: '12px',
          }}
        >
          Payment Details
        </div>

        <div
          style={{
            borderLeft: `1.3px solid ${DOC_COLORS.black}`,
            paddingLeft: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {[
            {
              label: 'Payment Method',
              value: receipt.transactionRef
                ? `${receipt.paymentMethod} (Ref: ${receipt.transactionRef})`
                : receipt.paymentMethod,
            },
            { label: 'Payment Type', value: receipt.paymentType },
            { label: 'Being Payment For', value: receipt.beingPaymentFor },
            { label: 'Notes', value: receipt.notes },
          ].map((row) => (
            <div key={row.label} style={{ display: 'flex', alignItems: 'baseline', fontSize: '11.5px' }}>
              <span style={{ fontFamily: SERIF_FONT, width: '142px', flexShrink: 0, color: DOC_COLORS.black }}>
                {row.label}:
              </span>
              <span
                style={{
                  flex: 1,
                  borderBottom: `1.1px solid ${DOC_COLORS.black}`,
                  paddingBottom: '2px',
                  paddingLeft: '3px',
                  minHeight: '16px',
                  color: DOC_COLORS.inkSoft,
                }}
              >
                {row.value || ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Account Summary matching template right-side rule */}
      <div style={{ marginTop: '6px', marginBottom: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
          <div style={{ width: '56%', height: '2.5px', backgroundColor: DOC_COLORS.black }} />
        </div>
        <div style={{ paddingLeft: '44%', paddingRight: '6px', fontSize: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontWeight: 700 }}>Total Invoice Amount</span>
            <span style={{ ...MONO_STYLE, fontWeight: 600 }}>{formatGhc(receipt.totalInvoiceAmount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontWeight: 700 }}>Previous Payments</span>
            <span style={{ ...MONO_STYLE, fontWeight: 600 }}>{formatGhc(receipt.previousPayments)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontWeight: 700 }}>Amount Paid Now</span>
            <span style={{ ...MONO_STYLE, fontWeight: 700 }}>{formatGhc(receipt.amountPaid)}</span>
          </div>
        </div>
        <div
          style={{
            borderTop: `1.8px solid ${DOC_COLORS.black}`,
            borderBottom: `1.3px solid ${DOC_COLORS.black}`,
            padding: '7px 8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingLeft: '44%',
          }}
        >
          <span style={{ fontWeight: 800, fontSize: '13px' }}>BALANCE REMAINING</span>
          <span style={{ ...MONO_STYLE, fontWeight: 700, fontSize: '14px' }}>
            {formatGhc(calc.balanceRemaining)}
          </span>
        </div>
      </div>

      {/* Signatures */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '56px',
          marginTop: 'auto',
          marginBottom: '26px',
        }}
      >
        <div>
          <div style={{ height: '62px' }} />
          <div style={{ borderTop: `1.3px solid ${DOC_COLORS.black}`, paddingTop: '5px' }}>
            <div style={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: '11.5px', color: DOC_COLORS.black }}>
              Customer Signature
            </div>
            <div style={{ fontSize: '10px', color: DOC_COLORS.muted, marginTop: '1px' }}>
              {customer.name || 'Client Representative'}
            </div>
          </div>
        </div>

        <div>
          <div style={{ height: '62px', display: 'flex', alignItems: 'flex-end', paddingBottom: '4px' }}>
            {branding.signatureDataUrl ? (
              <img
                src={branding.signatureDataUrl}
                alt="Authorized signature"
                referrerPolicy="no-referrer"
                style={{ maxHeight: '56px', maxWidth: '190px', objectFit: 'contain' }}
              />
            ) : null}
          </div>
          <div style={{ borderTop: `1.3px solid ${DOC_COLORS.black}`, paddingTop: '5px' }}>
            <div style={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: '11.5px', color: DOC_COLORS.black }}>
              Manager / Authorized Signature
            </div>
            <div style={{ fontSize: '10px', color: DOC_COLORS.muted, marginTop: '1px' }}>
              {receipt.receivedBy || 'For: kromZURUS'}
            </div>
          </div>
        </div>
      </div>

      <DocNotesBlock includeEstimateDisclaimer={false} />
      <DocFooterBanner />
    </article>
  );
}
