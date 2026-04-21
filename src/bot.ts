import { Telegraf } from 'telegraf';
import { env } from './config/env.js';
import type { BotContext } from './types/bot-context.js';
import { InMemorySessionStore } from './services/session.store.js';
import type { UserSessionState } from './types/session.js';
import { createSessionMiddleware } from './middlewares/session.js';
import { errorHandlerMiddleware } from './middlewares/error-handler.js';
import { ExchangeRateService } from './services/exchange-rate.service.js';
import { registerCommands } from './handlers/commands.js';
import { registerCallbacks } from './handlers/callbacks.js';
import { handleTextMessage } from './handlers/messages.js';

export const createBot = () => {
  const bot = new Telegraf<BotContext>(env.BOT_TOKEN);
  const sessionStore = new InMemorySessionStore<UserSessionState>();
  const exchangeRateService = new ExchangeRateService(env.API_KEY);

  bot.use(errorHandlerMiddleware);
  bot.use(createSessionMiddleware(sessionStore));

  registerCommands(bot, exchangeRateService);
  registerCallbacks(bot, exchangeRateService);
  bot.on('text', handleTextMessage(exchangeRateService));

  return bot;
};
