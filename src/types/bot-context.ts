import type { Context } from 'telegraf';
import type { UserSessionState } from './session.js';

export interface BotContext extends Context {
  session: UserSessionState;
}
