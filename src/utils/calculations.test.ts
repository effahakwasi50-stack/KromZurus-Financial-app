import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcBookQuotation,
  calcCostingRow,
  calcEstimateTotals,
  calcInvoiceTotals,
  calcReceiptTotals,
  formatGhc,
  numberToWordsGhc,
} from './calculations';
import { BOOK_RATES_BY_SIZE, createDefaultEstimateSections } from './defaults';

test('formatGhc formats Ghana Cedis with commas and two decimals', () => {
  assert.equal(formatGhc(0), 'GH¢ 0.00');
  assert.equal(formatGhc(1234.5), 'GH¢ 1,234.50');
  assert.equal(formatGhc(-50), '-GH¢ 50.00');
});

test('numberToWordsGhc converts whole numbers and pesewas accurately', () => {
  assert.equal(numberToWordsGhc(0), 'Zero Ghana Cedis Only');
  assert.equal(numberToWordsGhc(1200), 'One Thousand Two Hundred Ghana Cedis Only');
  assert.equal(numberToWordsGhc(1), 'One Ghana Cedi Only');
  assert.equal(
    numberToWordsGhc(250.75),
    'Two Hundred Fifty Ghana Cedis and Seventy-Five Pesewas Only'
  );
  assert.equal(numberToWordsGhc(0.5), 'Fifty Pesewas Only');
});

test('calcCostingRow handles normal quantities and zero copies without NaN', () => {
  assert.deepEqual(calcCostingRow({ qty: 4, unitPrice: 7.5 }, 100), {
    amount: 30,
    perCopy: 0.3,
  });
  assert.deepEqual(calcCostingRow({ qty: 4, unitPrice: 7.5 }, 0), {
    amount: 30,
    perCopy: 0,
  });
});

test('calcEstimateTotals computes section subtotals, total, and unit cost accurately', () => {
  const sections = createDefaultEstimateSections();
  const result = calcEstimateTotals(sections, 500);
  // DESIGN: 2*20 + 2*5 = 50
  assert.equal(result.sectionTotals.DESIGN.amount, 50);
  // PLATES: 4*7.5 = 30
  assert.equal(result.sectionTotals.PLATES.amount, 30);
  // PAPER: 250*0.5 + 25*0.5 = 137.5
  assert.equal(result.sectionTotals.PAPER.amount, 137.5);
  // PRESS: 4*10 + 2000*0.01 = 60
  assert.equal(result.sectionTotals.PRESS.amount, 60);
  // FINISHING: 500*0.05 + 1*4 + 500*0.05 = 54
  assert.equal(result.sectionTotals.FINISHING.amount, 54);
  assert.equal(result.totalAmount, 331.5);
  assert.ok(Math.abs(result.unitCost - 0.663) < 1e-6);
});

test('calcInvoiceTotals applies discount, transport, other add, payments, and OTHERS table', () => {
  const result = calcInvoiceTotals(
    [{ id: '1', quantity: 500, description: 'Brochure', unitPrice: 2 }], // 1000
    { discountPercent: 10, transport: 50, otherAdd: 25, payments: 200 },
    [{ id: 'o1', quantity: 2, description: 'Proofs', unitPrice: 15 }] // 30
  );
  // Discount = 100, mainTotal = (1000 + 50 + 25) - (100 + 200) = 775
  assert.equal(result.mainSubtotal, 1000);
  assert.equal(result.discountAmount, 100);
  assert.equal(result.mainTotal, 775);
  assert.equal(result.othersSubtotal, 30);
  assert.equal(result.grandTotal, 805);
});

test('calcBookQuotation calculates B/W qty, auto binding tier, unit cost, and total', () => {
  const qtn = calcBookQuotation({
    bookSize: 'B5',
    totalPages: 120,
    greyscalePages: 10,
    colouredPages: 10,
    coverQty: 1,
    copies: 200,
    rates: { ...BOOK_RATES_BY_SIZE.B5 },
    useAutoBindingTier: true,
    selectedBindingTier: 'from100To300',
    extraRows: [],
    comments: '',
  });
  assert.equal(qtn.bwQty, 100);
  assert.equal(qtn.isPageOverflow, false);
  assert.equal(qtn.activeTier, 'from100To300');
  // 100*0.12 (12) + 10*0.15 (1.5) + 10*1.0 (10) + 1*4 (4) + 5 (binding 100-300) = 32.5
  assert.ok(Math.abs(qtn.unitCost - 32.5) < 1e-6);
  assert.ok(Math.abs(qtn.totalQuotation - 6500) < 1e-6);
});

test('calcBookQuotation handles page overflow safely without negative B/W qty', () => {
  const qtn = calcBookQuotation({
    bookSize: 'A5',
    totalPages: 50,
    greyscalePages: 30,
    colouredPages: 40,
    coverQty: 1,
    copies: 100,
    rates: { ...BOOK_RATES_BY_SIZE.A5 },
    useAutoBindingTier: true,
    selectedBindingTier: 'upTo100',
    extraRows: [],
    comments: '',
  });
  assert.equal(qtn.isPageOverflow, true);
  assert.equal(qtn.bwQty, 0);
  assert.equal(qtn.rawBwQty, -20);
});

test('calcReceiptTotals computes balance remaining and amount in words', () => {
  const r = calcReceiptTotals({
    totalInvoiceAmount: 2000,
    previousPayments: 500,
    amountPaid: 1200,
  });
  assert.equal(r.totalPaidToDate, 1700);
  assert.equal(r.balanceRemaining, 300);
  assert.equal(r.amountInWords, 'One Thousand Two Hundred Ghana Cedis Only');
});
