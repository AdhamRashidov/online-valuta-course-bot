import { createBot } from './bot.js';

const bot = createBot();

bot.launch().then(() => {
  console.log('Bot muvaffaqiyatli ishga tushdi');
});

const gracefulShutdown = (signal: NodeJS.Signals) => {
  console.log(`${signal} signali olindi. Bot to‘xtatilmoqda...`);
  bot.stop(signal);
  process.exit(0);
};

process.once('SIGINT', () => gracefulShutdown('SIGINT'));
process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
