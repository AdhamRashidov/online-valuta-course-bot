import { Markup } from 'telegraf';
import { QUICK_AMOUNTS } from '../config/constants.js';

export const currencyInlineKeyboard = (currencies: readonly string[], prefix: 'from' | 'to') => {
  const buttons = currencies.map((currency) =>
    Markup.button.callback(currency, `select:${prefix}:${currency}`)
  );
  return Markup.inlineKeyboard(buttons, { columns: 3 });
};

export const amountInlineKeyboard = () =>
  Markup.inlineKeyboard(
    [...QUICK_AMOUNTS.map((amount) => Markup.button.callback(`${amount}`, `amount:${amount}`)), Markup.button.callback('⬅️ Orqaga', 'nav:back')],
    { columns: 2 }
  );

export const backInlineKeyboard = () =>
  Markup.inlineKeyboard([Markup.button.callback('⬅️ Orqaga', 'nav:back')], { columns: 1 });

export const homeInlineKeyboard = () =>
  Markup.inlineKeyboard(
    [Markup.button.callback('🔄 Yangi Hisob', 'menu:new'), Markup.button.callback('📊 UZS Jonli Kurslari', 'menu:list')],
    { columns: 2 }
  );
