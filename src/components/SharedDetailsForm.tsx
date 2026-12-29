import React from 'react';
import type {
  AppMode,
  CommercialSubMode,
  CustomerInfo,
  DocumentMeta,
  JobDescription,
} from '../types/billing';
import { NumberField, SectionAccordion, TextField } from './FormControls';

interface SharedDetailsFormProps {
  mode: AppMode;
  commercialSubMode: CommercialSubMode;
  meta: DocumentMeta;
  customer: CustomerInfo;
  job: JobDescription;
  onUpdateMeta: (patch: Partial<DocumentMeta>) => void;
  onUpdateCustomer: (patch: Partial<CustomerInfo>) => void;
  onUpdateJob: (patch: Partial<JobDescription>) => void;
}

export function SharedDetailsForm({
  mode,
  commercialSubMode,
  meta,
  customer,
  job,
  onUpdateMeta,
  onUpdateCustomer,
  onUpdateJob,
}: SharedDetailsFormProps) {
  const docNoConfig = (() => {
    if (mode === 'book') {
      return {
        label: 'Quotation No.',
        value: meta.quotationNo,
        key: 'quotationNo' as const,
      };
    }
    if (mode === 'receipt') {
      return {
        label: 'Receipt No.',
        value: meta.receiptNo,
        key: 'receiptNo' as const,
      };
    }
    if (commercialSubMode === 'invoice') {
      return {
        label: 'Invoice No.',
        value: meta.invoiceNo,
        key: 'invoiceNo' as const,
      };
    }
    return {
      label: 'Estimate No.',
      value: meta.estimateNo,
      key: 'estimateNo' as const,
    };
  })();

  return (
    <>
      <SectionAccordion
        title="Document & Customer Details"
        subtitle={customer.name || 'Add customer contact details'}
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
          <TextField
            id="doc-number"
            label={docNoConfig.label}
            value={docNoConfig.value}
            onChange={(val) => onUpdateMeta({ [docNoConfig.key]: val })}
            placeholder="e.g. INV-2026-001"
          />
          <TextField
            id="doc-date"
            label="Date"
            type="date"
            value={meta.date}
            onChange={(val) => onUpdateMeta({ date: val })}
          />
          <TextField
            id="doc-job-no"
            label="Job Number"
            value={meta.jobNo}
            onChange={(val) => onUpdateMeta({ jobNo: val })}
            placeholder="e.g. KZ-1042"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <TextField
            id="cust-name"
            label={mode === 'receipt' ? 'Received From (Customer)' : 'Customer Name'}
            value={customer.name}
            onChange={(val) => onUpdateCustomer({ name: val })}
            placeholder="Client or organization name"
            className="sm:col-span-2"
          />
          <TextField
            id="cust-address"
            label="Address"
            value={customer.address}
            onChange={(val) => onUpdateCustomer({ address: val })}
            placeholder="Street, city, or box address"
          />
          <TextField
            id="cust-tel"
            label="Tel"
            type="tel"
            value={customer.tel}
            onChange={(val) => onUpdateCustomer({ tel: val })}
            placeholder="024-XXXXXXX"
          />
        </div>
      </SectionAccordion>

      {mode !== 'receipt' && (
        <SectionAccordion
          title="Job Description"
          subtitle={job.jobName || 'Specify print job specifications'}
          defaultOpen={false}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <TextField
              id="job-name"
              label="Job Name"
              value={job.jobName}
              onChange={(val) => onUpdateJob({ jobName: val })}
              placeholder="e.g. Annual Report Brochure"
              className="sm:col-span-2"
            />
            <TextField
              id="job-size"
              label="Size"
              value={job.size}
              onChange={(val) => onUpdateJob({ size: val })}
              placeholder="e.g. A4, A5, B5"
            />
            <TextField
              id="job-pages"
              label="Number of Pages"
              value={job.pages}
              onChange={(val) => onUpdateJob({ pages: val })}
              placeholder="e.g. 6 Panels / 120 Pages"
            />
            <TextField
              id="job-material"
              label="Material"
              value={job.material}
              onChange={(val) => onUpdateJob({ material: val })}
              placeholder="e.g. 150gsm Art Paper"
            />
            <TextField
              id="job-origination"
              label="Origination"
              value={job.origination}
              onChange={(val) => onUpdateJob({ origination: val })}
              placeholder="e.g. Print-Ready Artwork"
            />
            <TextField
              id="job-colours"
              label="Colours"
              value={job.colours}
              onChange={(val) => onUpdateJob({ colours: val })}
              placeholder="e.g. 4/4 CMYK"
            />
            <TextField
              id="job-finishing"
              label="Finishing"
              value={job.finishing}
              onChange={(val) => onUpdateJob({ finishing: val })}
              placeholder="e.g. Folding & Trimming"
            />
            {mode === 'commercial' && (
              <NumberField
                id="job-copies"
                label="Quantity / Copies"
                value={job.copies}
                min={0}
                step="1"
                onChange={(val) => onUpdateJob({ copies: Math.max(0, Math.round(val)) })}
                className="sm:col-span-2"
              />
            )}
          </div>
        </SectionAccordion>
      )}
    </>
  );
}
