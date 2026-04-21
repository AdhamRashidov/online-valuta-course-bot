export type FlowStep = 'from' | 'to' | 'amount';

export interface ConversionFlowState {
  step: FlowStep;
  from?: string;
  to?: string;
}

export interface UserSessionState {
  flow?: ConversionFlowState;
}

export interface SessionStore<TSession> {
  get(userId: number): TSession | undefined;
  set(userId: number, state: TSession): void;
  delete(userId: number): void;
}
