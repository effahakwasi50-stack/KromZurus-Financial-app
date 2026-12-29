import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
  PenLine,
} from 'lucide-react';
import type {
  AppMode,
  AppState,
  BookQuotationData,
  BookSize,
  BrandingConfig,
  CommercialSubMode,
  CostingRow,
  CostingSectionId,
  CustomerInfo,
  DocumentMeta,
  InvoiceAdjustments,
  JobDescription,
  LineItem,
  ReceiptData,
} from './types/billing';
import { calcEstimateTotals, calcInvoiceTotals } from './utils/calculations';
import { BOOK_RATES_BY_SIZE, createInitialAppState } from './utils/defaults';
import { exportSinglePageA4Pdf } from './utils/pdfExport';
import { BrandSettingsModal } from './components/BrandSettingsModal';
import { SharedDetailsForm } from './components/SharedDetailsForm';
import { EstimateEditor } from './components/EstimateEditor';
import { InvoiceEditor } from './components/InvoiceEditor';
import { BookQuotationEditor } from './components/BookQuotationEditor';
import { ReceiptEditor } from './components/ReceiptEditor';
import { PreviewPane } from './components/preview/PreviewPane';

const STORAGE_KEY = 'kromzurus_billing_suite_v1';

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createInitialAppState();
    return {
      branding: { ...defaults.branding, ...(parsed.branding ?? {}) },
      meta: { ...defaults.meta, ...(parsed.meta ?? {}) },
      customer: { ...defaults.customer, ...(parsed.customer ?? {}) },
      job: { ...defaults.job, ...(parsed.job ?? {}) },
      estimateSections: Array.isArray(parsed.estimateSections) && parsed.estimateSections.length > 0
        ? parsed.estimateSections
        : defaults.estimateSections,
      estimateComments:
        typeof parsed.estimateComments === 'string'
          ? parsed.estimateComments
          : defaults.estimateComments,
      invoice: {
        ...defaults.invoice,
        ...(parsed.invoice ?? {}),
        adjustments: {
          ...defaults.invoice.adjustments,
          ...(parsed.invoice?.adjustments ?? {}),
        },
        mainItems: Array.isArray(parsed.invoice?.mainItems)
          ? parsed.invoice.mainItems
          : defaults.invoice.mainItems,
        otherItems: Array.isArray(parsed.invoice?.otherItems)
          ? parsed.invoice.otherItems
          : defaults.invoice.otherItems,
      },
      book: {
        ...defaults.book,
        ...(parsed.book ?? {}),
        rates: {
          ...defaults.book.rates,
          ...(parsed.book?.rates ?? {}),
        },
        extraRows: Array.isArray(parsed.book?.extraRows)
          ? parsed.book.extraRows
          : defaults.book.extraRows,
      },
      receipt: { ...defaults.receipt, ...(parsed.receipt ?? {}) },
    };
  } catch {
    return createInitialAppState();
  }
}

let uidCounter = 1;
function makeId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now()}-${uidCounter}`;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [mode, setMode] = useState<AppMode>('commercial');
  const [commercialSubMode, setCommercialSubMode] = useState<CommercialSubMode>('estimate');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((kind: 'success' | 'error', text: string) => {
    setNotice({ kind, text });
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 3200);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g. very large logo uploads)
    }
  }, [state]);

  const updateBranding = (patch: Partial<BrandingConfig>) =>
    setState((prev) => ({ ...prev, branding: { ...prev.branding, ...patch } }));

  const updateMeta = (patch: Partial<DocumentMeta>) =>
    setState((prev) => ({ ...prev, meta: { ...prev.meta, ...patch } }));

  const updateCustomer = (patch: Partial<CustomerInfo>) =>
    setState((prev) => ({ ...prev, customer: { ...prev.customer, ...patch } }));

  const updateJob = (patch: Partial<JobDescription>) =>
    setState((prev) => ({ ...prev, job: { ...prev.job, ...patch } }));

  // Estimate handlers
  const updateCostingRow = (
    sectionId: CostingSectionId,
    rowId: string,
    patch: Partial<CostingRow>
  ) =>
    setState((prev) => ({
      ...prev,
      estimateSections: prev.estimateSections.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              rows: sec.rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)),
            }
          : sec
      ),
    }));

  const addCostingRow = (sectionId: CostingSectionId) =>
    setState((prev) => ({
      ...prev,
      estimateSections: prev.estimateSections.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              rows: [
                ...sec.rows,
                {
                  id: makeId(sectionId.toLowerCase()),
                  description: `Custom ${sectionId} item`,
                  qty: 1,
                  unitPrice: 0,
                },
              ],
            }
          : sec
      ),
    }));

  const deleteCostingRow = (sectionId: CostingSectionId, rowId: string) =>
    setState((prev) => ({
      ...prev,
      estimateSections: prev.estimateSections.map((sec) =>
        sec.id === sectionId
          ? { ...sec, rows: sec.rows.filter((r) => r.id !== rowId) }
          : sec
      ),
    }));

  const handleSyncToInvoice = () => {
    const totals = calcEstimateTotals(state.estimateSections, state.job.copies);
    const descriptionParts = [
      state.job.jobName || 'Printed Job',
      state.job.material ? state.job.material : '',
      state.job.colours ? state.job.colours : '',
    ].filter(Boolean);

    const roundedUnit = Math.round(totals.unitCost * 100) / 100;

    setState((prev) => {
      const rest = prev.invoice.mainItems.slice(1);
      const firstId = prev.invoice.mainItems[0]?.id ?? makeId('inv-main');
      return {
        ...prev,
        invoice: {
          ...prev.invoice,
          mainItems: [
            {
              id: firstId,
              quantity: prev.job.copies,
              description: descriptionParts.join(' · '),
              unitPrice: roundedUnit,
            },
            ...rest,
          ],
        },
      };
    });
    setCommercialSubMode('invoice');
    showNotice('success', 'Estimate synced into Customer Invoice.');
  };

  // Invoice handlers
  const updateMainItem = (id: string, patch: Partial<LineItem>) =>
    setState((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        mainItems: prev.invoice.mainItems.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      },
    }));

  const addMainItem = () =>
    setState((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        mainItems: [
          ...prev.invoice.mainItems,
          { id: makeId('inv-main'), quantity: 1, description: '', unitPrice: 0 },
        ],
      },
    }));

  const deleteMainItem = (id: string) =>
    setState((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        mainItems: prev.invoice.mainItems.filter((item) => item.id !== id),
      },
    }));

  const updateAdjustments = (patch: Partial<InvoiceAdjustments>) =>
    setState((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        adjustments: { ...prev.invoice.adjustments, ...patch },
      },
    }));

  const updateOtherItem = (id: string, patch: Partial<LineItem>) =>
    setState((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        otherItems: prev.invoice.otherItems.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      },
    }));

  const addOtherItem = () =>
    setState((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        otherItems: [
          ...prev.invoice.otherItems,
          { id: makeId('inv-oth'), quantity: 1, description: '', unitPrice: 0 },
        ],
      },
    }));

  const deleteOtherItem = (id: string) =>
    setState((prev) => ({
      ...prev,
      invoice: {
        ...prev.invoice,
        otherItems: prev.invoice.otherItems.filter((item) => item.id !== id),
      },
    }));

  // Book quotation handlers
  const handleSelectBookSize = (size: BookSize) =>
    setState((prev) => ({
      ...prev,
      book: {
        ...prev.book,
        bookSize: size,
        rates: { ...BOOK_RATES_BY_SIZE[size] },
      },
    }));

  const updateBook = (patch: Partial<BookQuotationData>) =>
    setState((prev) => ({ ...prev, book: { ...prev.book, ...patch } }));

  const updateBookRate = (key: keyof BookQuotationData['rates'], value: number) =>
    setState((prev) => ({
      ...prev,
      book: {
        ...prev.book,
        rates: { ...prev.book.rates, [key]: Math.max(0, value) },
      },
    }));

  const addBookExtraRow = () =>
    setState((prev) => ({
      ...prev,
      book: {
        ...prev.book,
        extraRows: [
          ...prev.book.extraRows,
          { id: makeId('book-ext'), quantity: 1, description: '', unitPrice: 0 },
        ],
      },
    }));

  const updateBookExtraRow = (id: string, patch: Partial<LineItem>) =>
    setState((prev) => ({
      ...prev,
      book: {
        ...prev.book,
        extraRows: prev.book.extraRows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      },
    }));

  const deleteBookExtraRow = (id: string) =>
    setState((prev) => ({
      ...prev,
      book: {
        ...prev.book,
        extraRows: prev.book.extraRows.filter((r) => r.id !== id),
      },
    }));

  // Receipt handlers
  const updateReceipt = (patch: Partial<ReceiptData>) =>
    setState((prev) => ({ ...prev, receipt: { ...prev.receipt, ...patch } }));

  const handlePullFromInvoice = () => {
    const invTotals = calcInvoiceTotals(
      state.invoice.mainItems,
      { ...state.invoice.adjustments, payments: 0 },
      state.invoice.otherItems
    );
    const depositAmount = Math.round(invTotals.grandTotal * 0.7 * 100) / 100;
    setState((prev) => ({
      ...prev,
      receipt: {
        ...prev.receipt,
        invoiceRefNo: prev.meta.invoiceNo,
        beingPaymentFor: prev.job.jobName
          ? `${prev.job.jobName} (${prev.job.copies} Copies)`
          : prev.invoice.mainItems[0]?.description || '',
        totalInvoiceAmount: Math.round(invTotals.grandTotal * 100) / 100,
        previousPayments: prev.invoice.adjustments.payments,
        amountPaid: depositAmount,
      },
    }));
    showNotice('success', 'Pulled details from active Invoice.');
  };

  // PDF Export
  const handleDownloadPdf = async () => {
    if (!sheetRef.current || exporting) return;
    setExporting(true);
    try {
      const filename = (() => {
        if (mode === 'book') return `kromZURUS_Quotation_${state.meta.quotationNo || 'doc'}.pdf`;
        if (mode === 'receipt') return `kromZURUS_Receipt_${state.meta.receiptNo || 'doc'}.pdf`;
        if (commercialSubMode === 'invoice') {
          return `kromZURUS_Invoice_${state.meta.invoiceNo || 'doc'}.pdf`;
        }
        return `kromZURUS_Estimate_${state.meta.estimateNo || 'doc'}.pdf`;
      })();

      await exportSinglePageA4Pdf(sheetRef.current, filename);
      showNotice('success', `Exported ${filename}`);
    } catch (err) {
      console.error('PDF export failed:', err);
      showNotice('error', 'Could not export PDF. Use the Print button as fallback.');
    } finally {
      setExporting(false);
    }
  };

  const handleResetDefaults = () => {
    const fresh = createInitialAppState();
    setState(fresh);
    window.localStorage.removeItem(STORAGE_KEY);
    showNotice('success', 'Restored default rates and sample data.');
  };

  return (
    <div className="flex h-screen flex-col bg-[#ECEEF2] text-[#17202A] overflow-hidden">
      {/* Clean 3-Zone Top Header */}
      <header className="no-print flex h-14 shrink-0 items-center justify-between gap-4 sm:gap-8 border-b border-[#D5DCE4] bg-white px-4 sm:px-6 z-20">
        {/* Zone 1: Single text element wordmark */}
        <div className="font-display text-lg font-extrabold tracking-tight text-[#17202A] whitespace-nowrap shrink-0">
          <span className="font-medium text-[#0F4C81]">krom</span>ZURUS
        </div>

        {/* Zone 2: Clean single-line mode links */}
        <nav
          aria-label="Document modes"
          className="hidden md:flex items-center gap-6 text-[13px] font-medium h-full"
        >
          {[
            { id: 'commercial' as const, label: 'Commercial' },
            { id: 'book' as const, label: 'Book Quotation' },
            { id: 'receipt' as const, label: 'Receipt' },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`relative flex h-full items-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0F4C81] font-semibold'
                    : 'text-[#64748B] hover:text-[#17202A]'
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0F4C81]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F4C81] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#0A3760] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{exporting ? 'Exporting...' : 'Download PDF'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Mode Bar + Edit/Preview Toggle */}
      <div className="no-print flex lg:hidden shrink-0 items-center justify-between gap-2 border-b border-[#D5DCE4] bg-[#F8FAFC] px-3 py-2">
        <div className="flex md:hidden items-center gap-1 overflow-x-auto">
          {[
            { id: 'commercial' as const, label: 'Commercial' },
            { id: 'book' as const, label: 'Book' },
            { id: 'receipt' as const, label: 'Receipt' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`rounded px-2.5 py-1 text-[12px] font-medium whitespace-nowrap shrink-0 ${
                mode === tab.id
                  ? 'bg-[#0F4C81] text-white'
                  : 'text-[#475569] hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 rounded-md bg-[#E2E8F0] p-0.5 ml-auto shrink-0">
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[12px] font-medium whitespace-nowrap ${
              mobileView === 'edit' ? 'bg-white text-[#17202A] shadow-sm' : 'text-[#475569]'
            }`}
          >
            <PenLine className="h-3 w-3" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[12px] font-medium whitespace-nowrap ${
              mobileView === 'preview' ? 'bg-white text-[#17202A] shadow-sm' : 'text-[#475569]'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <main className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Panel: Editable Inputs */}
        <div
          className={`no-print flex flex-col border-r border-[#D5DCE4] bg-white lg:w-[48%] xl:w-[45%] w-full min-h-0 ${
            mobileView === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Workspace Sub-Toolbar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#DDE2E8] bg-[#F8FAFC] px-4 py-2.5">
            {mode === 'commercial' ? (
              <div
                role="tablist"
                aria-label="Commercial document view"
                className="inline-flex items-center rounded-md bg-[#E2E8F0] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={commercialSubMode === 'estimate'}
                  onClick={() => setCommercialSubMode('estimate')}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    commercialSubMode === 'estimate'
                      ? 'bg-white text-[#0F4C81] shadow-sm'
                      : 'text-[#475569] hover:text-[#17202A]'
                  }`}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Estimate (Costing)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={commercialSubMode === 'invoice'}
                  onClick={() => setCommercialSubMode('invoice')}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    commercialSubMode === 'invoice'
                      ? 'bg-white text-[#0F4C81] shadow-sm'
                      : 'text-[#475569] hover:text-[#17202A]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Customer Invoice</span>
                </button>
              </div>
            ) : (
              <div className="text-[12px] font-semibold text-[#17202A]">
                {mode === 'book' ? 'Book Quotation Calculator' : 'Customer Receipt Builder'}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:border-[#0F4C81] hover:text-[#0F4C81] transition-colors whitespace-nowrap"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Logo &amp; Sign</span>
            </button>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto workspace-scroll">
            <SharedDetailsForm
              mode={mode}
              commercialSubMode={commercialSubMode}
              meta={state.meta}
              customer={state.customer}
              job={state.job}
              onUpdateMeta={updateMeta}
              onUpdateCustomer={updateCustomer}
              onUpdateJob={updateJob}
            />

            {mode === 'commercial' && commercialSubMode === 'estimate' && (
              <EstimateEditor
                sections={state.estimateSections}
                copies={state.job.copies}
                comments={state.estimateComments}
                onUpdateCopies={(copies) => updateJob({ copies })}
                onUpdateRow={updateCostingRow}
                onAddRow={addCostingRow}
                onDeleteRow={deleteCostingRow}
                onUpdateComments={(estimateComments) =>
                  setState((prev) => ({ ...prev, estimateComments }))
                }
                onSyncToInvoice={handleSyncToInvoice}
              />
            )}

            {mode === 'commercial' && commercialSubMode === 'invoice' && (
              <InvoiceEditor
                invoice={state.invoice}
                onUpdateMainItem={updateMainItem}
                onAddMainItem={addMainItem}
                onDeleteMainItem={deleteMainItem}
                onUpdateAdjustments={updateAdjustments}
                onUpdateOtherItem={updateOtherItem}
                onAddOtherItem={addOtherItem}
                onDeleteOtherItem={deleteOtherItem}
                onUpdateComments={(comments) =>
                  setState((prev) => ({
                    ...prev,
                    invoice: { ...prev.invoice, comments },
                  }))
                }
              />
            )}

            {mode === 'book' && (
              <BookQuotationEditor
                book={state.book}
                onSelectSize={handleSelectBookSize}
                onUpdateBook={updateBook}
                onUpdateRate={updateBookRate}
                onAddExtraRow={addBookExtraRow}
                onUpdateExtraRow={updateBookExtraRow}
                onDeleteExtraRow={deleteBookExtraRow}
              />
            )}

            {mode === 'receipt' && (
              <ReceiptEditor
                receipt={state.receipt}
                hasSignature={Boolean(state.branding.signatureDataUrl)}
                onUpdateReceipt={updateReceipt}
                onPullFromInvoice={handlePullFromInvoice}
                onOpenSignaturePad={() => setSettingsOpen(true)}
              />
            )}
          </div>
        </div>

        {/* Right Panel: Live A4 Preview */}
        <div
          className={`flex-1 min-w-0 min-h-0 ${
            mobileView === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          <PreviewPane
            mode={mode}
            commercialSubMode={commercialSubMode}
            state={state}
            sheetRef={sheetRef}
          />
        </div>
      </main>

      {/* Brand Assets & Signature Modal */}
      <BrandSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        branding={state.branding}
        onUpdateBranding={updateBranding}
        onResetDefaults={handleResetDefaults}
      />

      {/* Transient feedback notice */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-md px-4 py-2 text-[12px] font-medium shadow-lg ${
            notice.kind === 'error'
              ? 'bg-[#9F1239] text-white'
              : 'bg-[#17202A] text-white'
          }`}
        >
          {notice.kind === 'success' && <Check className="h-3.5 w-3.5 text-[#38BDF8]" />}
          <span>{notice.text}</span>
        </div>
      )}
    </div>
  );
}
