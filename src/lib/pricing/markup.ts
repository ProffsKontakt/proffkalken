// PK markup logic — applied on top of installer cost price
// All values in ore

const VAT_RATE = 0.25;

interface MarkupInput {
  costPrice: number;          // ore — total cost from installer
  markupPercent: number;      // e.g. 15 means 15%
  greenDeduction: number;     // ore
}

interface MarkupResult {
  pkMarkup: number;
  customerPriceExVat: number;
  customerPriceInclVat: number;
  customerPriceAfterDeduction: number;
  customerPriceAfterDeductionInclVat: number;
}

export function applyMarkup(input: MarkupInput): MarkupResult {
  const pkMarkup = Math.round(input.costPrice * input.markupPercent / 100);
  const customerPriceExVat = input.costPrice + pkMarkup;
  const customerPriceInclVat = Math.round(customerPriceExVat * (1 + VAT_RATE));
  const customerPriceAfterDeduction = customerPriceInclVat - input.greenDeduction;
  // Green deduction is already inc. VAT equivalent, so we show the final price
  const customerPriceAfterDeductionInclVat = customerPriceAfterDeduction;

  return {
    pkMarkup,
    customerPriceExVat,
    customerPriceInclVat,
    customerPriceAfterDeduction,
    customerPriceAfterDeductionInclVat,
  };
}
