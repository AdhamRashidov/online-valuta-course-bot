import type { BotContext } from '../types/bot-context.js';
import { SELECT_CURRENCIES } from '../config/constants.js';
import {
  amountInlineKeyboard,
  backInlineKeyboard,
  currencyInlineKeyboard,
  homeInlineKeyboard
} from '../keyboards/inline.js';
import { escapeMarkdownV2 } from '../utils/markdown.js';
import { formatAmount, parseAmount } from '../services/formatter.service.js';
import { ExchangeRateService } from '../services/exchange-rate.service.js';

export const askFromCurrency = async (ctx: BotContext) => {
  ctx.session.flow = { step: 'from' };
  await ctx.reply(
    '*💱 Valyuta Konvertori*\n\n*Manba valyutani* tanlang yoki kodini yozing \\(masalan, USD\\):',
    {
      parse_mode: 'MarkdownV2',
      ...currencyInlineKeyboard(SELECT_CURRENCIES, 'from')
    }
  );
};

export const askToCurrency = async (ctx: BotContext, from: string) => {
  ctx.session.flow = { step: 'to', from };
  await ctx.reply(
    `*🔁 Manba valyuta:* ${escapeMarkdownV2(from)}\n\n*Maqsad valyutani* tanlang yoki kodini yozing:`,
    {
      parse_mode: 'MarkdownV2',
      ...currencyInlineKeyboard(SELECT_CURRENCIES, 'to')
    }
  );
};

export const askAmount = async (ctx: BotContext, from: string, to: string) => {
  ctx.session.flow = { step: 'amount', from, to };
  await ctx.reply(
    [
      '*🧮 Miqdorni Kiriting*',
      '',
      `Dan: ${escapeMarkdownV2(from)}`,
      `Ga: ${escapeMarkdownV2(to)}`,
      '',
      "Miqdorni qo'lda kiriting yoki pastdagi tezkor tugmalardan birini bosing:"
    ].join('\n'),
    {
      parse_mode: 'MarkdownV2',
      ...amountInlineKeyboard()
    }
  );
};

export const sendResult = async (
  ctx: BotContext,
  exchangeRateService: ExchangeRateService,
  amount: number,
  from: string,
  to: string
) => {
  const result = await exchangeRateService.convert(from, to, amount);

  await ctx.reply(
    [
      '*✅ Konvertatsiya Yakunlandi*',
      '',
      `\\- ${escapeMarkdownV2(formatAmount(amount, from))}`,
      `\\- ${escapeMarkdownV2(formatAmount(result, to))}`,
      '',
      '_Keyingi amal uchun pastdagi menyudan foydalaning\\._'
    ].join('\n'),
    {
      parse_mode: 'MarkdownV2',
      ...homeInlineKeyboard()
    }
  );
};

export const handleTextMessage = (exchangeRateService: ExchangeRateService) => async (ctx: BotContext) => {
  const textRaw = ctx.message && 'text' in ctx.message ? ctx.message.text.trim() : '';
  if (!textRaw || textRaw.startsWith('/')) {
    return;
  }

  const text = textRaw.toUpperCase();
  const state = ctx.session.flow;

  if (!state) {
    await askFromCurrency(ctx);
    return;
  }

  if (state.step === 'from') {
    if (!SELECT_CURRENCIES.includes(text as (typeof SELECT_CURRENCIES)[number])) {
      await ctx.reply(`⚠️ Noto'g'ri valyuta\\. Iltimos, inline tugmalardan birini tanlang\\.`, {
        parse_mode: 'MarkdownV2',
        ...currencyInlineKeyboard(SELECT_CURRENCIES, 'from')
      });
      return;
    }

    await askToCurrency(ctx, text);
    return;
  }

  if (state.step === 'to') {
    if (!SELECT_CURRENCIES.includes(text as (typeof SELECT_CURRENCIES)[number])) {
      await ctx.reply(`⚠️ Noto'g'ri maqsad valyuta\\. Iltimos, ro'yxatdan tanlang\\.`, {
        parse_mode: 'MarkdownV2',
        ...currencyInlineKeyboard(SELECT_CURRENCIES, 'to')
      });
      return;
    }

    if (text === state.from) {
      await ctx.reply(`⚠️ Manba va maqsad valyuta bir xil bo'lishi mumkin emas\\.`, {
        parse_mode: 'MarkdownV2',
        ...currencyInlineKeyboard(SELECT_CURRENCIES, 'to')
      });
      return;
    }

    await askAmount(ctx, state.from ?? 'USD', text);
    return;
  }

  if (state.step === 'amount') {
    const amount = parseAmount(textRaw);
    if (!amount) {
      await ctx.reply(`⚠️ Iltimos, musbat va to'g'ri son kiriting \\(masalan, 150 yoki 150\\.75\\)\\.`, {
        parse_mode: 'MarkdownV2',
        ...backInlineKeyboard()
      });
      return;
    }

    if (!state.from || !state.to) {
      await askFromCurrency(ctx);
      return;
    }

    await sendResult(ctx, exchangeRateService, amount, state.from, state.to);
    ctx.session.flow = undefined;
  }
};
