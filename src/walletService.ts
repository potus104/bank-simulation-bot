import {
  FinancialRecord,
  Account,
  AccountDatabase,
  ConversationState,
  ConversationStore,
  OperationType,
  ActionResult
} from './types';

/**
 * AccountManager - Handles all financial operations and user account management
 * Uses class-based approach with private methods for internal operations
 */
class AccountManager {
  private accountDb: AccountDatabase;
  private conversationDb: ConversationStore;
  private readonly SESSION_EXPIRY_MINUTES = 5;
  private readonly MAX_DEPOSIT_AMOUNT = 10000;

  constructor() {
    this.accountDb = {};
    this.conversationDb = {};
  }

  /**
   * Generate a unique identifier for financial records
   * Uses timestamp combined with random hex string
   */
  private createRecordIdentifier(): string {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 11);
    return `${timestamp}-${randomPart}`;
  }

  /**
   * Retrieve account or initialize new one if not exists
   */
  private fetchAccount(telegramUserId: number): Account {
    if (!this.accountDb[telegramUserId]) {
      this.accountDb[telegramUserId] = {
        telegramUserId,
        availableFunds: 0,
        recordHistory: []
      };
    }
    return this.accountDb[telegramUserId];
  }

  /**
   * Create and store a financial record
   */
  private logTransaction(account: Account, operationType: OperationType, value: number): void {
    const record: FinancialRecord = {
      recordId: this.createRecordIdentifier(),
      operationType,
      value,
      createdAt: new Date(),
      memo: this.generateMemo(operationType, value)
    };

    account.recordHistory.unshift(record);
  }

  /**
   * Generate descriptive memo for transaction
   */
  private generateMemo(operationType: OperationType, value: number): string {
    if (operationType === 'fund') {
      return `Added $${value.toFixed(2)} to account`;
    }
    return `Removed $${value.toFixed(2)} from account`;
  }

  /**
   * Validate numeric input is properly formatted
   */
  private isValidNumericInput(input: string): boolean {
    const numericPattern = /^\d+\.?\d*$/;
    return numericPattern.test(input.trim());
  }

  /**
   * Check if conversation has expired based on timestamp
   */
  private hasConversationExpired(state: ConversationState): boolean {
    const currentTime = new Date();
    const elapsedMinutes = (currentTime.getTime() - state.initiatedAt.getTime()) / 60000;
    return elapsedMinutes > this.SESSION_EXPIRY_MINUTES;
  }

  /**
   * Public API: Get current account balance
   */
  public retrieveBalance(telegramUserId: number): number {
    const account = this.fetchAccount(telegramUserId);
    return account.availableFunds;
  }

  /**
   * Public API: Add funds to account
   */
  public depositFunds(telegramUserId: number, value: number): ActionResult {
    if (value <= 0) {
      return {
        successful: false,
        currentBalance: 0,
        notification: "Value must be positive"
      };
    }

    if (value > this.MAX_DEPOSIT_AMOUNT) {
      return {
        successful: false,
        currentBalance: 0,
        notification: `Maximum deposit is $${this.MAX_DEPOSIT_AMOUNT.toFixed(2)}`
      };
    }

    const account = this.fetchAccount(telegramUserId);
    account.availableFunds += value;
    this.logTransaction(account, 'fund', value);

    return {
      successful: true,
      currentBalance: account.availableFunds,
      notification: `Deposited $${value.toFixed(2)}. Balance: $${account.availableFunds.toFixed(2)}`
    };
  }

  /**
   * Public API: Remove funds from account
   */
  public deductFunds(telegramUserId: number, value: number): ActionResult {
    if (value <= 0) {
      return {
        successful: false,
        currentBalance: 0,
        notification: "Value must be positive"
      };
    }

    const account = this.fetchAccount(telegramUserId);

    if (account.availableFunds < value) {
      return {
        successful: false,
        currentBalance: account.availableFunds,
        notification: "Insufficient balance"
      };
    }

    account.availableFunds -= value;
    this.logTransaction(account, 'withdraw', value);

    return {
      successful: true,
      currentBalance: account.availableFunds,
      notification: `Withdrew $${value.toFixed(2)}. Balance: $${account.availableFunds.toFixed(2)}`
    };
  }

  /**
   * Public API: Get recent transaction history
   */
  public fetchTransactionHistory(telegramUserId: number, count: number = 5): FinancialRecord[] {
    const account = this.fetchAccount(telegramUserId);
    return account.recordHistory.slice(0, count);
  }

  /**
   * Public API: Initialize conversation state for interactive mode
   */
  public initiateConversation(telegramUserId: number, operationType: OperationType): void {
    this.conversationDb[telegramUserId] = {
      telegramUserId,
      awaitingAction: operationType,
      initiatedAt: new Date()
    };
  }

  /**
   * Public API: Retrieve active conversation state
   */
  public retrieveConversationState(telegramUserId: number): OperationType | null {
    const state = this.conversationDb[telegramUserId];

    if (!state) return null;

    if (this.hasConversationExpired(state)) {
      this.terminateConversation(telegramUserId);
      return null;
    }

    return state.awaitingAction;
  }

  /**
   * Public API: Clear conversation state
   */
  public terminateConversation(telegramUserId: number): void {
    delete this.conversationDb[telegramUserId];
  }

  /**
   * Public API: Validate input string for amount parsing
   */
  public validateAmountInput(input: string): boolean {
    return this.isValidNumericInput(input);
  }
}

// Export singleton instance for application-wide use
const accountManager = new AccountManager();
export default accountManager;
