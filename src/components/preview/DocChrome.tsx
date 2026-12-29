import React from 'react';
import type { BrandingConfig } from '../../types/billing';
import { FIXED_NOTES } from '../../utils/defaults';

export const DOC_COLORS = {
  ink: '#17202A',
  inkSoft: '#334155',
  muted: '#64748B',
  brand: '#0F4C81',
  brandLight: '#EEF4FA',
  border: '#1E293B',
  borderSoft: '#CBD5E1',
  surfaceAlt: '#F8FAFC',
  white: '#FFFFFF',
  danger: '#9F1239',
} as const;

/** Geometric CMYK print-house registration mark used when no custom logo is uploaded */
function DefaultKromMark() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 42 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="38" height="38" rx="4" fill="#17202A" />
      <circle cx="21" cy="21" r="10.5" stroke="#FFFFFF" strokeWidth="1.5" />
      <line x1="21" y1="6" x2="21" y2="36" stroke="#FFFFFF" strokeWidth="1.2" />
      <line x1="6" y1="21" x2="36" y2="21" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="21" cy="21" r="4" fill="#0F4C81" stroke="#FFFFFF" strokeWidth="1.2" />
      <rect x="7" y="7" width="4" height="4" fill="#0EA5E9" />
      <rect x="31" y="7" width="4" height="4" fill="#E11D48" />
      <rect x="7" y="31" width="4" height="4" fill="#EAB308" />
      <rect x="31" y="31" width="4" height="4" fill="#FFFFFF" />
    </svg>
  );
}

export function DocHeader({
  branding,
  jobNo,
}: {
  branding: BrandingConfig;
  jobNo?: string;
}) {
  return (
    <header
      style={{
        borderBottom: `2.5px solid ${DOC_COLORS.ink}`,
        paddingBottom: '12px',
        marginBottom: '14px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {branding.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt="kromZURUS logo"
              referrerPolicy="no-referrer"
              style={{
                height: '46px',
                maxWidth: '130px',
                objectFit: 'contain',
              }}
            />
          ) : (
            <DefaultKromMark />
          )}
          <div>
            <div
              style={{
                fontFamily: '"Bricolage Grotesque", sans-serif',
                fontSize: '30px',
                lineHeight: '1',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: DOC_COLORS.ink,
              }}
            >
              <span style={{ fontWeight: 500, color: DOC_COLORS.brand }}>krom</span>
              ZURUS
            </div>
            <div
              style={{
                fontSize: '10px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: DOC_COLORS.muted,
                marginTop: '3px',
                fontWeight: 600,
              }}
            >
              Commercial Printing &amp; Graphic Design
            </div>
          </div>
        </div>

        <div
          style={{
            textAlign: 'right',
            fontSize: '10px',
            lineHeight: '1.5',
            color: DOC_COLORS.inkSoft,
          }}
        >
          <div>
            <strong style={{ color: DOC_COLORS.ink }}>Website:</strong>{' '}
            {branding.website}
          </div>
          <div>
            <strong style={{ color: DOC_COLORS.ink }}>Tel:</strong> {branding.tel}
          </div>
          <div>
            <strong style={{ color: DOC_COLORS.ink }}>e-mail:</strong>{' '}
            {branding.email}
          </div>
          {jobNo ? (
            <div
              style={{
                marginTop: '2px',
                fontFamily: '"IBM Plex Mono", monospace',
                fontSize: '9.5px',
                color: DOC_COLORS.brand,
                fontWeight: 600,
              }}
            >
              JOB NO.: {jobNo}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export function DocBanner({ title }: { title: string }) {
  return (
    <div
      style={{
        backgroundColor: DOC_COLORS.brand,
        color: DOC_COLORS.white,
        textAlign: 'center',
        padding: '7px 12px',
        marginBottom: '12px',
        letterSpacing: '0.2em',
        fontFamily: '"Bricolage Grotesque", sans-serif',
        fontSize: '15px',
        fontWeight: 700,
        borderTop: `1px solid ${DOC_COLORS.ink}`,
        borderBottom: `1px solid ${DOC_COLORS.ink}`,
      }}
    >
      {title}
    </div>
  );
}

export function DocNotesAndBanner({ includeEstimateDisclaimer = true }: { includeEstimateDisclaimer?: boolean }) {
  const notes = includeEstimateDisclaimer ? FIXED_NOTES : FIXED_NOTES.slice(0, 2);
  return (
    <footer style={{ marginTop: 'auto', paddingTop: '12px' }}>
      <div
        style={{
          border: `1px solid ${DOC_COLORS.borderSoft}`,
          backgroundColor: DOC_COLORS.surfaceAlt,
          padding: '8px 11px',
          marginBottom: '10px',
        }}
      >
        <div
          style={{
            fontSize: '9px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: DOC_COLORS.ink,
            marginBottom: '4px',
          }}
        >
          NOTE:
        </div>
        <ul
          style={{
            margin: 0,
            paddingLeft: '14px',
            fontSize: '8.75px',
            lineHeight: '1.45',
            color: DOC_COLORS.inkSoft,
          }}
        >
          {notes.map((line, i) => (
            <li key={i} style={{ marginBottom: i < notes.length - 1 ? '2px' : 0 }}>
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div
        style={{
          backgroundColor: DOC_COLORS.ink,
          color: DOC_COLORS.white,
          textAlign: 'center',
          padding: '8px 12px',
          fontFamily: '"Bricolage Grotesque", sans-serif',
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.14em',
        }}
      >
        THANK YOU FOR DOING BUSINESS WITH US
      </div>
    </footer>
  );
}

export const A4_SHEET_STYLE: React.CSSProperties = {
  width: '794px',
  minHeight: '1123px',
  backgroundColor: '#FFFFFF',
  color: '#17202A',
  padding: '34px 38px 30px 38px',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
};

export const MONO_STYLE: React.CSSProperties = {
  fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
  fontVariantNumeric: 'tabular-nums',
};
