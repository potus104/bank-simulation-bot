// Type definitions for the wallet bot application

export type OperationType = 'fund' | 'withdraw';

export type ActionResult = {
  successful: boolean;
  currentBalance: number;
  notification: string;
};

// Represents a financial operation in the system
export interface FinancialRecord {
  recordId: string;
  operationType: OperationType;
  value: number;
  createdAt: Date;
  memo: string;
}

// Account information for individual users
export interface Account {
  telegramUserId: number;
  availableFunds: number;
  recordHistory: FinancialRecord[];
}

// In-memory database structure for accounts
export interface AccountDatabase {
  [key: number]: Account;
}

// Conversation state for multi-step interactions
export interface ConversationState {
  telegramUserId: number;
  awaitingAction: OperationType | null;
  initiatedAt: Date;
}

// In-memory storage for active conversations
export interface ConversationStore {
  [key: number]: ConversationState;
}
