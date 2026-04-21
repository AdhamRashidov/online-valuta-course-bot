import type { MiddlewareFn } from 'telegraf';
import type { BotContext } from '../types/bot-context.js';

export const errorHandlerMiddleware: MiddlewareFn<BotContext> = async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    console.error('Unhandled bot error:', {
      error,
      userId: ctx.from?.id,
      chatId: ctx.chat?.id,
      updateType: ctx.updateType
    });

    try {
      await ctx.reply('❌ Xatolik yuz berdi. Iltimos, /new buyrug‘i bilan qayta urinib ko‘ring.');
    } catch (replyError) {
      console.error('Failed to send fallback error message:', replyError);
    }
  }
};
