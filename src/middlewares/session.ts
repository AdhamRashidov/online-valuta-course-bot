import { MiddlewareFn } from 'telegraf';
import type { BotContext } from '../types/bot-context.js';
import type { UserSessionState } from '../types/session.js';
import type { SessionStore } from '../types/session.js';

export const createSessionMiddleware = (
  store: SessionStore<UserSessionState>
): MiddlewareFn<BotContext> => {
  return async (ctx, next) => {
    const userId = ctx.from?.id;

    if (!userId) {
      return next();
    }

    ctx.session = store.get(userId) ?? {};
    await next();
    store.set(userId, ctx.session);
  };
};
