import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface SectionAccordionProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function SectionAccordion({
  title,
  subtitle,
  defaultOpen = true,
  children,
  rightSlot,
}: SectionAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border-b border-[#DDE2E8] bg-white">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex flex-1 items-center justify-between gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] rounded-sm"
        >
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold tracking-tight text-[#17202A]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-[#64748B] truncate">{subtitle}</p>
            )}
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
        {rightSlot}
      </div>
      {open && Boolean(children) && <div className="px-4 pb-4 pt-1">{children}</div>}
    </section>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'date' | 'tel' | 'email';
  className?: string;
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  className = '',
}: TextFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-[11px] font-medium text-[#475569] mb-1"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[13px] text-[#17202A] placeholder:text-[#94A3B8] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15 transition-colors"
      />
    </div>
  );
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: string;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
  step = 'any',
  prefix,
  suffix,
  className = '',
}: NumberFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-[11px] font-medium text-[#475569] mb-1"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="pointer-events-none absolute left-2.5 text-[11px] font-mono text-[#64748B]">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            onChange(Number.isFinite(parsed) ? parsed : 0);
          }}
          className={`w-full rounded-md border border-[#CBD5E1] bg-white py-1.5 text-[13px] font-mono tabular-nums text-[#17202A] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15 transition-colors ${
            prefix ? 'pl-10 pr-2.5' : 'px-2.5'
          } ${suffix ? 'pr-8' : ''}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-2.5 text-[11px] font-mono text-[#64748B]">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: TextAreaFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[11px] font-medium text-[#475569] mb-1"
      >
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[13px] leading-relaxed text-[#17202A] placeholder:text-[#94A3B8] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15 transition-colors resize-y"
      />
    </div>
  );
}
