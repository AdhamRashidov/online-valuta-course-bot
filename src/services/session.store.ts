import type { SessionStore } from '../types/session.js';

export class InMemorySessionStore<TSession> implements SessionStore<TSession> {
  private readonly map = new Map<number, TSession>();

  get(userId: number): TSession | undefined {
    return this.map.get(userId);
  }

  set(userId: number, state: TSession): void {
    this.map.set(userId, state);
  }

  delete(userId: number): void {
    this.map.delete(userId);
  }
}
