export const parseAmount = (rawValue: string): number | null => {
  const normalized = rawValue.trim().replace(/\s+/g, '').replace(',', '.');
  const amount = Number.parseFloat(normalized);

  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  return amount;
};

export const formatAmount = (value: number, currencyCode: string): string => {
  if (currencyCode === 'UZS') {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      maximumFractionDigits: 2
    }).format(value);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 4
  }).format(value);
};

export const formatNumber = (value: number, locale = 'en-US', maximumFractionDigits = 4): string =>
  new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value);
