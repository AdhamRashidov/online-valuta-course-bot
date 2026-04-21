import type { Telegraf } from 'telegraf';
import type { BotContext } from '../types/bot-context.js';
import { LIST_CURRENCIES } from '../config/constants.js';
import { homeInlineKeyboard } from '../keyboards/inline.js';
import { formatNumber } from '../services/formatter.service.js';
import { ExchangeRateService } from '../services/exchange-rate.service.js';
import { askFromCurrency } from './messages.js';
import { escapeMarkdownV2 } from '../utils/markdown.js';

export const registerCommands = (
  bot: Telegraf<BotContext>,
  exchangeRateService: ExchangeRateService
): void => {
  bot.start(async (ctx) => {
    await askFromCurrency(ctx);
  });

  bot.command('new', async (ctx) => {
    await askFromCurrency(ctx);
  });

  bot.command('list', async (ctx) => {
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
};
