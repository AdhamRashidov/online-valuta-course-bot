export const SELECT_CURRENCIES = ['USD', 'EUR', 'RUB', 'GBP', 'KZT', 'UZS'] as const;
export const LIST_CURRENCIES = ['USD', 'EUR', 'RUB', 'GBP', 'KZT'] as const;

export const QUICK_AMOUNTS = [100, 500, 1000, 10000] as const;

export type CurrencyCode = (typeof SELECT_CURRENCIES)[number];
