import React, { useEffect, useRef, useState } from 'react';
import { Eraser, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { BrandingConfig } from '../types/billing';

interface BrandSettingsModalProps {
  open: boolean;
  onClose: () => void;
  branding: BrandingConfig;
  onUpdateBranding: (patch: Partial<BrandingConfig>) => void;
  onResetDefaults: () => void;
}

export function BrandSettingsModal({
  open,
  onClose,
  branding,
  onUpdateBranding,
  onResetDefaults,
}: BrandSettingsModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#0F4C81';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setHasStroke(false);
  }, [open]);

  if (!open) return null;

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const saveDrawnSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    onUpdateBranding({ signatureDataUrl: canvas.toDataURL('image/png') });
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'signatureDataUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateBranding({ [field]: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brand-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-lg border border-[#CBD5E1] bg-white shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
          <h2
            id="brand-settings-title"
            className="font-display text-base font-bold text-[#17202A]"
          >
            Brand Assets &amp; Signature
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close brand settings"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#17202A] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-6 workspace-scroll">
          {/* Logo upload */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <h3 className="text-[13px] font-semibold text-[#17202A]">
                Company Logo (Optional)
              </h3>
              <span className="text-[11px] text-[#64748B]">PNG, JPG or SVG</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC] overflow-hidden">
                {branding.logoDataUrl ? (
                  <img
                    src={branding.logoDataUrl}
                    alt="Uploaded company logo"
                    className="max-h-full max-w-full object-contain p-1"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-[11px] text-[#94A3B8]">No logo</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12px] font-medium text-[#17202A] hover:bg-[#F8FAFC] transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handleFileUpload(e, 'logoDataUrl')}
                  />
                </label>
                {branding.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateBranding({ logoDataUrl: null })}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px] font-medium text-[#9F1239] hover:bg-[#FFF1F2] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <hr className="border-[#E2E8F0]" />

          {/* Authorized Signature Pad */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <h3 className="text-[13px] font-semibold text-[#17202A]">
                Manager / Authorized Signature
              </h3>
              <span className="text-[11px] text-[#64748B]">Shown on Receipt PDF</span>
            </div>

            <div className="rounded-md border border-[#CBD5E1] bg-white overflow-hidden">
              <canvas
                ref={canvasRef}
                width={440}
                height={120}
                data-testid="signature-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full h-[110px] touch-none cursor-crosshair block bg-white"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={saveDrawnSignature}
                  disabled={!hasStroke}
                  className="rounded-md bg-[#0F4C81] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#0A3760] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Apply Drawn Signature
                </button>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] px-2.5 py-1.5 text-[12px] font-medium text-[#475569] hover:bg-[#F8FAFC] transition-colors"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>Clear Pad</span>
                </button>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#17202A] hover:bg-[#F8FAFC] transition-colors">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleFileUpload(e, 'signatureDataUrl')}
                />
              </label>
            </div>

            {branding.signatureDataUrl && (
              <div className="mt-3 flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-medium text-[#475569]">Active:</span>
                  <img
                    src={branding.signatureDataUrl}
                    alt="Saved authorized signature"
                    className="h-9 max-w-[160px] object-contain mix-blend-multiply"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateBranding({ signatureDataUrl: null })}
                  className="text-[11px] font-medium text-[#9F1239] hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <hr className="border-[#E2E8F0]" />

          {/* Reset section */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-[13px] font-semibold text-[#17202A]">
                Restore Default Rates &amp; Sample Data
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Resets all costing items, book rates, and fields to factory defaults.
              </p>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] px-3 py-1.5 text-[12px] font-medium text-[#475569] hover:bg-[#F8FAFC] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="rounded-md bg-[#9F1239] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#881337] transition-colors"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-md border border-[#CBD5E1] px-2 py-1.5 text-[12px] text-[#475569]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#17202A] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#273545] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
