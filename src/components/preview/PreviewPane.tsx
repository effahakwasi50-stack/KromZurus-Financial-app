import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import type { AppMode, AppState, CommercialSubMode } from '../../types/billing';
import {
  BookQuotationPreview,
  EstimatePreview,
  InvoicePreview,
  ReceiptPreview,
} from './DocumentPreviews';

interface PreviewPaneProps {
  mode: AppMode;
  commercialSubMode: CommercialSubMode;
  state: AppState;
  sheetRef: React.RefObject<HTMLDivElement | null>;
}

const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

export function PreviewPane({
  mode,
  commercialSubMode,
  state,
  sheetRef,
}: PreviewPaneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fitScale, setFitScale] = useState(0.75);
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [showEmptyRows, setShowEmptyRows] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const computeScale = () => {
      const availableW = Math.max(240, el.clientWidth - 40);
      const availableH = Math.max(300, el.clientHeight - 36);
      const scaleW = availableW / A4_WIDTH;
      const scaleH = availableH / A4_HEIGHT;
      // On desktop, fit the full single A4 page cleanly; on narrow screens, fit width
      const targetScale = el.clientWidth < 640 ? scaleW : Math.min(scaleW, scaleH);
      setFitScale(Math.min(1, Math.max(0.32, targetScale)));
    };

    computeScale();
    const ro = new ResizeObserver(computeScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activeScale = zoomMode === 'fit' ? fitScale : zoomMode;

  const docLabel = (() => {
    if (mode === 'book') return `Quotation · ${state.meta.quotationNo || 'Draft'}`;
    if (mode === 'receipt') return `Official Receipt · ${state.meta.receiptNo || 'Draft'}`;
    if (commercialSubMode === 'invoice') return `Invoice · ${state.meta.invoiceNo || 'Draft'}`;
    return `Estimate Sheet · ${state.meta.estimateNo || 'Draft'}`;
  })();

  const handleStepZoom = (delta: number) => {
    setZoomMode((prev) => {
      const base = prev === 'fit' ? fitScale : prev;
      return Math.min(1.25, Math.max(0.35, Math.round((base + delta) * 100) / 100));
    });
  };

  return (
    <div className="flex h-full flex-col proof-table-bg overflow-hidden">
      {/* Preview Toolbar */}
      <div className="no-print flex shrink-0 items-center justify-between gap-2 border-b border-[#D5DCE4] bg-white/95 px-4 py-2 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[12px] font-semibold text-[#17202A] truncate">
            {docLabel}
          </span>
          <span className="hidden sm:inline text-[11px] text-[#64748B] whitespace-nowrap">
            A4 · Single Page
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {mode === 'commercial' && commercialSubMode === 'estimate' && (
            <label className="mr-1.5 hidden md:inline-flex items-center gap-1.5 text-[11px] text-[#475569] cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={showEmptyRows}
                onChange={(e) => setShowEmptyRows(e.target.checked)}
                className="rounded border-[#CBD5E1] text-[#0F4C81] focus:ring-[#0F4C81]"
              />
              <span>Show all rows</span>
            </label>
          )}

          <button
            type="button"
            onClick={() => handleStepZoom(-0.1)}
            aria-label="Zoom out preview"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#D5DCE4] bg-white text-[#475569] hover:text-[#17202A] hover:bg-[#F8FAFC] transition-colors"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[42px] text-center font-mono text-[11px] tabular-nums text-[#475569]">
            {Math.round(activeScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleStepZoom(0.1)}
            aria-label="Zoom in preview"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#D5DCE4] bg-white text-[#475569] hover:text-[#17202A] hover:bg-[#F8FAFC] transition-colors"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomMode('fit')}
            aria-label="Fit preview to width"
            title="Fit to width"
            className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
              zoomMode === 'fit'
                ? 'border-[#0F4C81] bg-[#EEF4FA] text-[#0F4C81]'
                : 'border-[#D5DCE4] bg-white text-[#475569] hover:text-[#17202A]'
            }`}
          >
            <Maximize2 className="h-3 w-3" />
            <span className="hidden sm:inline">Fit</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print document"
            title="Print A4"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#D5DCE4] bg-white text-[#475569] hover:text-[#17202A] hover:bg-[#F8FAFC] transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable A4 Proof Table */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-5 workspace-scroll flex justify-center items-start"
      >
        <div
          style={{
            width: `${A4_WIDTH * activeScale}px`,
            height: `${A4_HEIGHT * activeScale}px`,
            flexShrink: 0,
            position: 'relative',
          }}
        >
          <div
            ref={sheetRef}
            className="print-only-root shadow-[0_14px_38px_-12px_rgba(15,23,42,0.28),0_2px_6px_rgba(15,23,42,0.08)]"
            style={{
              width: `${A4_WIDTH}px`,
              minHeight: `${A4_HEIGHT}px`,
              transform: `scale(${activeScale})`,
              transformOrigin: 'top left',
              backgroundColor: '#FFFFFF',
            }}
          >
            {mode === 'commercial' && commercialSubMode === 'estimate' && (
              <EstimatePreview state={state} showEmptyRows={showEmptyRows} />
            )}
            {mode === 'commercial' && commercialSubMode === 'invoice' && (
              <InvoicePreview state={state} />
            )}
            {mode === 'book' && <BookQuotationPreview state={state} />}
            {mode === 'receipt' && <ReceiptPreview state={state} />}
          </div>
        </div>
      </div>
    </div>
  );
}
