import type { Telegraf } from 'telegraf';
import type { BotContext } from '../types/bot-context.js';
import { SELECT_CURRENCIES } from '../config/constants.js';
import { homeInlineKeyboard } from '../keyboards/inline.js';
import { ExchangeRateService } from '../services/exchange-rate.service.js';
import { askAmount, askFromCurrency, askToCurrency, sendResult } from './messages.js';
import { formatNumber } from '../services/formatter.service.js';
import { LIST_CURRENCIES } from '../config/constants.js';
import { escapeMarkdownV2 } from '../utils/markdown.js';

const isSupportedCurrency = (code: string): boolean =>
  SELECT_CURRENCIES.includes(code as (typeof SELECT_CURRENCIES)[number]);

export const registerCallbacks = (
  bot: Telegraf<BotContext>,
  exchangeRateService: ExchangeRateService
): void => {
  bot.action(/^menu:new$/, async (ctx) => {
    await ctx.answerCbQuery();
    await askFromCurrency(ctx);
  });

  bot.action(/^menu:list$/, async (ctx) => {
    await ctx.answerCbQuery('Jonli kurslar yuklanmoqda...');
    const rates = await exchangeRateService.getLatestRates('UZS');
    const lines = ['*📊 UZS Asosidagi Jonli Kurslar*', ''];

    for (const code of LIST_CURRENCIES) {
      const perUzs = rates[code];
      if (!perUzs) continue;
      const uzsPerCode = 1 / perUzs;
      lines.push(`\\- 1 ${code} \\= ${escapeMarkdownV2(formatNumber(uzsPerCode, 'uz-UZ', 2))} UZS`);
    }

    await ctx.reply(lines.join('\n'), {
      parse_mode: 'MarkdownV2',
      ...homeInlineKeyboard()
    });
  });

  bot.action(/^select:from:([A-Z]{3})$/, async (ctx) => {
    const from = ctx.match[1];
    await ctx.answerCbQuery();
    if (!from) {
      await askFromCurrency(ctx);
      return;
    }

    if (!isSupportedCurrency(from)) {
      await askFromCurrency(ctx);
      return;
    }

    await askToCurrency(ctx, from);
  });

  bot.action(/^select:to:([A-Z]{3})$/, async (ctx) => {
    const to = ctx.match[1];
    const from = ctx.session.flow?.from;
    await ctx.answerCbQuery();
    if (!to) {
      await askFromCurrency(ctx);
      return;
    }

    if (!from || !isSupportedCurrency(to) || to === from) {
      if (!from) {
        await askFromCurrency(ctx);
      } else {
        await askToCurrency(ctx, from);
      }
      return;
    }

    await askAmount(ctx, from, to);
  });

  bot.action(/^amount:(\d+(?:\.\d+)?)$/, async (ctx) => {
    const amountRaw = ctx.match[1];
    if (!amountRaw) {
      await askFromCurrency(ctx);
      return;
    }
    const amount = Number.parseFloat(amountRaw);
    const state = ctx.session.flow;
    await ctx.answerCbQuery('Hisoblanmoqda...');

    if (!state?.from || !state.to || !Number.isFinite(amount) || amount <= 0) {
      await askFromCurrency(ctx);
      return;
    }

    await sendResult(ctx, exchangeRateService, amount, state.from, state.to);
    ctx.session.flow = undefined;
  });

  bot.action(/^nav:back$/, async (ctx) => {
    await ctx.answerCbQuery();
    const state = ctx.session.flow;

    if (!state || state.step === 'from') {
      await askFromCurrency(ctx);
      return;
    }

    if (state.step === 'to') {
      await askFromCurrency(ctx);
      return;
    }

    if (state.step === 'amount') {
      await askToCurrency(ctx, state.from ?? 'USD');
    }
  });
};
