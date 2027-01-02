import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { BrandingConfig } from '../../types/billing';

export const DOC_COLORS = {
  black: '#000000',
  ink: '#111111',
  inkSoft: '#222222',
  muted: '#555555',
  red: '#C8322B',
  lavender: '#C99AF0',
  lavenderSoft: '#F3E8FD',
  lineSoft: '#D1D5DB',
  white: '#FFFFFF',
} as const;

export const SERIF_FONT = 'Georgia, "Times New Roman", Times, serif';
export const SANS_FONT = '"Plus Jakarta Sans", Arial, Helvetica, sans-serif';
export const MONO_FONT = '"IBM Plex Mono", ui-monospace, monospace';

export const A4_SHEET_STYLE: React.CSSProperties = {
  width: '794px',
  minHeight: '1123px',
  backgroundColor: '#FFFFFF',
  color: '#000000',
  padding: '28px 46px 26px 46px',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  fontFamily: SANS_FONT,
};

export const MONO_STYLE: React.CSSProperties = {
  fontFamily: MONO_FONT,
  fontVariantNumeric: 'tabular-nums',
};

/** Authentic kr⊕mZURUS registration-crosshair wordmark matching the original PDF template */
function KromZurusWordmark() {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      <span
        style={{
          fontFamily: '"Plus Jakarta Sans", Arial, sans-serif',
          fontSize: '42px',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: DOC_COLORS.ink,
        }}
      >
        kr
      </span>

      {/* Red registration crosshair target replacing the 'o' */}
      <svg
        width="38"
        height="46"
        viewBox="0 0 38 46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{
          margin: '0 0px 0 0px',
          transform: 'translateY(11px)',
          flexShrink: 0,
        }}
      >
        {/* Crosshair outer lines */}
        <line x1="19" y1="1" x2="19" y2="45" stroke={DOC_COLORS.red} strokeWidth="1.5" />
        <line x1="2" y1="23" x2="36" y2="23" stroke={DOC_COLORS.red} strokeWidth="1.5" />
        {/* Circle */}
        <circle cx="19" cy="23" r="10.5" stroke={DOC_COLORS.red} strokeWidth="2.1" fill="none" />
      </svg>

      <span
        style={{
          fontFamily: '"Plus Jakarta Sans", Arial, sans-serif',
          fontSize: '42px',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: DOC_COLORS.ink,
          marginRight: '2px',
        }}
      >
        m
      </span>

      <span
        style={{
          position: 'relative',
          display: 'inline-block',
          fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", Arial, sans-serif',
          fontSize: '42px',
          fontWeight: 800,
          letterSpacing: '-0.025em',
          color: DOC_COLORS.red,
          paddingBottom: '2px',
        }}
      >
        ZURUS
        {/* Double thin underline directly under ZURUS */}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '-2px',
            right: '-2px',
            bottom: '1px',
            height: '2px',
            backgroundColor: DOC_COLORS.red,
          }}
        />
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '-2px',
            right: '-2px',
            bottom: '-3px',
            height: '1.2px',
            backgroundColor: DOC_COLORS.black,
          }}
        />
      </span>
    </div>
  );
}

function useWebsiteQr(url: string): string | null {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const target = url || 'https://kromzurus.netlify.app/';
    QRCode.toDataURL(target, {
      width: 160,
      margin: 0,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [url]);

  return dataUrl;
}

export function DocHeader({
  branding,
}: {
  branding: BrandingConfig;
  jobNo?: string;
}) {
  const qrDataUrl = useWebsiteQr(branding.website);

  return (
    <header style={{ marginBottom: '14px' }}>
      {/* Centered Wordmark + Top-Right QR Code */}
      <div
        style={{
          position: 'relative',
          minHeight: '88px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingRight: '18px',
          }}
        >
          {branding.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt="kromZURUS logo"
              referrerPolicy="no-referrer"
              style={{
                maxHeight: '68px',
                maxWidth: '280px',
                objectFit: 'contain',
              }}
            />
          ) : (
            <KromZurusWordmark />
          )}
        </div>

        {/* Crisp scannable QR Code anchored top-right */}
        <div
          style={{
            position: 'absolute',
            top: '0px',
            right: '0px',
            width: '74px',
            height: '74px',
            backgroundColor: '#FFFFFF',
          }}
        >
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Scan to visit kromZURUS website"
              style={{
                width: '74px',
                height: '74px',
                display: 'block',
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Double-bordered contact line */}
      <div
        style={{
          borderTop: `1.5px solid ${DOC_COLORS.black}`,
          borderBottom: `1.5px solid ${DOC_COLORS.black}`,
          padding: '5px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px',
          fontSize: '10.5px',
          color: DOC_COLORS.black,
          fontFamily: SANS_FONT,
          whiteSpace: 'nowrap',
        }}
      >
        <span>Website: {branding.website}</span>
        <span>Tel: {branding.tel}</span>
        <span>e-mail: {branding.email}</span>
      </div>
    </header>
  );
}

/** Underlined serif meta & customer form rows matching the reference PDF */
export function UnderlinedField({
  label,
  value,
  labelWidth = '118px',
  mono = false,
}: {
  label: string;
  value: string;
  labelWidth?: string;
  mono?: boolean;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', width: '100%' }}>
      <span
        style={{
          fontFamily: SERIF_FONT,
          fontWeight: 700,
          fontSize: '13px',
          color: DOC_COLORS.black,
          width: labelWidth,
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      <span
        style={{
          flex: 1,
          borderBottom: `1.3px solid ${DOC_COLORS.black}`,
          paddingBottom: '2px',
          paddingLeft: '4px',
          minHeight: '19px',
          fontSize: '12px',
          color: DOC_COLORS.inkSoft,
          fontFamily: mono ? MONO_FONT : SANS_FONT,
          fontVariantNumeric: mono ? 'tabular-nums' : undefined,
        }}
      >
        {value || ''}
      </span>
    </div>
  );
}

/** Large bold uppercase document title with thick black underline underneath */
export function DocSectionHeading({
  title,
  size = '26px',
  marginBottom = '10px',
  marginTop = '12px',
}: {
  title: string;
  size?: string;
  marginBottom?: string;
  marginTop?: string;
}) {
  return (
    <div style={{ marginTop, marginBottom }}>
      <span
        style={{
          display: 'inline-block',
          fontFamily: SANS_FONT,
          fontSize: size,
          fontWeight: 800,
          letterSpacing: '0.01em',
          color: DOC_COLORS.black,
          borderBottom: `3px solid ${DOC_COLORS.black}`,
          paddingBottom: '1px',
          lineHeight: 1.05,
        }}
      >
        {title}
      </span>
    </div>
  );
}

/** Signature double-line open table header matching QUANTITY | DESCRIPTION | UNIT PRICE | AMOUNT */
export const TABLE_HEADER_ROW_STYLE: React.CSSProperties = {
  borderTop: `1.5px solid ${DOC_COLORS.black}`,
  borderBottom: `1.5px solid ${DOC_COLORS.black}`,
  backgroundColor: '#FFFFFF',
  color: DOC_COLORS.black,
};

/** Exact lavender NOTE + Comments block matching the reference PDF */
export function DocNotesBlock({
  customComments,
  includeEstimateDisclaimer = true,
}: {
  customComments?: string;
  includeEstimateDisclaimer?: boolean;
}) {
  const hasCustomComments = Boolean(customComments && customComments.trim().length > 0);
  const showCommentsRow = includeEstimateDisclaimer || hasCustomComments;
  return (
    <div style={{ marginTop: '10px', marginBottom: '10px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '94px 1fr',
          columnGap: '16px',
          rowGap: '6px',
          alignItems: 'start',
        }}
      >
        {/* Row 1: Lavender NOTE badge + payment/no-refund policy */}
        <div
          style={{
            backgroundColor: DOC_COLORS.lavender,
            color: DOC_COLORS.black,
            textAlign: 'center',
            fontWeight: 700,
            fontSize: '11.5px',
            letterSpacing: '0.04em',
            padding: '4px 8px',
            fontFamily: SANS_FONT,
          }}
        >
          NOTE
        </div>
        <div
          style={{
            fontSize: '11px',
            lineHeight: '1.4',
            color: DOC_COLORS.black,
          }}
        >
          <div style={{ marginBottom: '4px' }}>All prices are quoted in Ghana Cedis.</div>
          <div>
            Once estimate is ordered and 70% of payment is made, there will be no refund of said
            payment once production begins.
          </div>
        </div>

        {/* Row 2: Comments label + restored sentence + custom comments */}
        {showCommentsRow && (
          <>
            <div
              style={{
                fontSize: '11.5px',
                fontWeight: 700,
                color: DOC_COLORS.black,
                textAlign: 'center',
                paddingTop: '2px',
              }}
            >
              Comments
            </div>
            <div
              style={{
                fontSize: '10.5px',
                lineHeight: '1.4',
                color: DOC_COLORS.black,
                paddingTop: '2px',
              }}
            >
              {includeEstimateDisclaimer && (
                <div style={{ fontStyle: 'italic' }}>
                  The actual cost can only be determined during actual production although the price
                  may stay the same. This remains as an ESTIMATE
                </div>
              )}
              {hasCustomComments && (
                <div
                  style={{
                    marginTop: includeEstimateDisclaimer ? '4px' : 0,
                    color: DOC_COLORS.inkSoft,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {customComments}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Reusable Manager / Authorized Signature stamp using the default or uploaded signature */
export function ManagerSignatureStamp({
  signatureDataUrl,
  label = 'Manager / Authorized Signature',
  sublabel = 'For: kromZURUS',
  compact = false,
}: {
  signatureDataUrl: string | null;
  label?: string;
  sublabel?: string;
  compact?: boolean;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: compact ? '10px' : '18px',
        marginBottom: compact ? '6px' : '18px',
      }}
    >
      <div style={{ width: compact ? '210px' : '250px' }}>
        <div
          style={{
            height: compact ? '44px' : '58px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-start',
            paddingBottom: '2px',
          }}
        >
          {signatureDataUrl ? (
            <img
              src={signatureDataUrl}
              alt="Manager authorized signature"
              referrerPolicy="no-referrer"
              style={{
                maxHeight: compact ? '42px' : '56px',
                maxWidth: compact ? '180px' : '220px',
                objectFit: 'contain',
                mixBlendMode: 'multiply',
              }}
            />
          ) : null}
        </div>
        <div style={{ borderTop: `1.3px solid ${DOC_COLORS.black}`, paddingTop: '4px' }}>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontWeight: 700,
              fontSize: compact ? '10px' : '11.5px',
              color: DOC_COLORS.black,
            }}
          >
            {label}
          </div>
          {sublabel ? (
            <div style={{ fontSize: compact ? '9px' : '10px', color: DOC_COLORS.muted, marginTop: '1px' }}>
              {sublabel}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Exact full-width soft lavender footer banner */
export function DocFooterBanner() {
  return (
    <div
      style={{
        backgroundColor: DOC_COLORS.lavender,
        color: DOC_COLORS.black,
        textAlign: 'center',
        padding: '6px 12px',
        fontFamily: SANS_FONT,
        fontSize: '12px',
        fontWeight: 800,
        letterSpacing: '0.03em',
      }}
    >
      THANK YOU FOR DOING BUSINESS WITH US
    </div>
  );
}
