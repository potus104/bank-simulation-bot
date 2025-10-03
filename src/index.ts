import { Telegraf, Context } from 'telegraf';
import { Update } from 'telegraf/typings/core/types/typegram';
import * as dotenv from 'dotenv';
import accountManager from './walletService';

dotenv.config();

const botInstance = new Telegraf(process.env.BOT_TOKEN!);

// Constants for messages
const MESSAGES = {
  WELCOME: `
🎉 Welcome to Your Virtual Wallet Bot! 🎉

Manage your simulated wallet with these commands:

💰 /balance - View your current account balance
💵 /fund <amount> or /fund - Deposit money into your account
💸 /withdraw <amount> or /withdraw - Remove money from your account
📊 /transactions - See your recent transaction history

Note: This is a simulation environment with virtual currency only.

Ready to start? Try /balance to see your account status!
  `,
  INVALID_USER: '❌ Could not authenticate user.',
  ERROR_BALANCE: '❌ Failed to retrieve balance. Please try again.',
  ERROR_FUND: '❌ Unable to process deposit. Please try again.',
  ERROR_WITHDRAW: '❌ Unable to process withdrawal. Please try again.',
  ERROR_TRANSACTIONS: '❌ Failed to retrieve transaction history.',
  INVALID_AMOUNT: '❌ Please provide a valid positive number.\nExample: ',
  NO_TRANSACTIONS: '📝 No transactions found in your account history.',
  UNKNOWN_COMMAND: `
❓ Command not recognized. Available commands:

💰 /balance - View your current account balance
💵 /fund <amount> or /fund - Deposit money into your account
💸 /withdraw <amount> or /withdraw - Remove money from your account
📊 /transactions - See your recent transaction history

Example: /fund 100 or simply /fund
  `,
  FUND_PROMPT: '💵 Please enter the deposit amount:\n\nFormat: 50 or 100.50',
  WITHDRAW_PROMPT: (balance: number) =>
    `💸 Please enter the withdrawal amount:\n\nCurrent Balance: $${balance.toFixed(2)}\nFormat: 25 or 50.75`
};

/**
 * Helper function to extract user ID from context
 */
const extractUserId = (ctx: Context): number | null => {
  return ctx.from?.id ?? null;
};

/**
 * Helper function to safely extract text from message
 */
const extractMessageText = (ctx: Context): string => {
  return (ctx.message && 'text' in ctx.message) ? ctx.message.text : '';
};

/**
 * Parse and validate amount from command arguments
 */
const parseAmountFromArgs = (messageText: string): { valid: boolean; amount: number } => {
  const parts = messageText.split(' ');

  if (parts.length < 2) {
    return { valid: false, amount: 0 };
  }

  const amountString = parts[1].trim();

  if (!accountManager.validateAmountInput(amountString)) {
    return { valid: false, amount: 0 };
  }

  const parsedAmount = parseFloat(amountString);

  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return { valid: false, amount: 0 };
  }

  return { valid: true, amount: parsedAmount };
};

/**
 * Parse and validate amount from text input
 */
const parseAmountFromText = (text: string): { valid: boolean; amount: number } => {
  const cleanText = text.trim();

  if (!accountManager.validateAmountInput(cleanText)) {
    return { valid: false, amount: 0 };
  }

  const parsedAmount = parseFloat(cleanText);

  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return { valid: false, amount: 0 };
  }

  return { valid: true, amount: parsedAmount };
};

/**
 * Format transaction history for display
 */
const formatTransactionHistory = (records: any[]): string => {
  let output = '📊 Recent Transaction History:\n\n';

  records.forEach((record) => {
    const icon = record.operationType === 'fund' ? '💵' : '💸';
    const prefix = record.operationType === 'fund' ? '+' : '-';
    const dateStr = record.createdAt.toLocaleDateString();
    const timeStr = record.createdAt.toLocaleTimeString();

    output += `${icon} ${prefix}$${record.value.toFixed(2)}\n`;
    output += `   ${record.memo}\n`;
    output += `   ${dateStr} at ${timeStr}\n\n`;
  });

  return output;
};

// Command handler: /start
botInstance.start((ctx: Context) => {
  ctx.reply(MESSAGES.WELCOME);
});

// Command handler: /balance
botInstance.command('balance', (ctx: Context) => {
  try {
    const userId = extractUserId(ctx);

    if (!userId) {
      ctx.reply(MESSAGES.INVALID_USER);
      return;
    }

    const currentBalance = accountManager.retrieveBalance(userId);
    ctx.reply(`💰 Your current balance is $${currentBalance.toFixed(2)}`);
  } catch (error) {
    console.error('Balance retrieval error:', error);
    ctx.reply(MESSAGES.ERROR_BALANCE);
  }
});

// Command handler: /fund
botInstance.command('fund', (ctx: Context) => {
  try {
    const userId = extractUserId(ctx);

    if (!userId) {
      ctx.reply(MESSAGES.INVALID_USER);
      return;
    }

    const messageText = extractMessageText(ctx);
    const { valid, amount } = parseAmountFromArgs(messageText);

    if (!valid) {
      accountManager.initiateConversation(userId, 'fund');
      ctx.reply(MESSAGES.FUND_PROMPT);
      return;
    }

    const result = accountManager.depositFunds(userId, amount);

    if (result.successful) {
      ctx.reply(`✅ ${result.notification}`);
    } else {
      ctx.reply(`❌ ${result.notification}`);
    }
  } catch (error) {
    console.error('Fund operation error:', error);
    ctx.reply(MESSAGES.ERROR_FUND);
  }
});

// Command handler: /withdraw
botInstance.command('withdraw', (ctx: Context) => {
  try {
    const userId = extractUserId(ctx);

    if (!userId) {
      ctx.reply(MESSAGES.INVALID_USER);
      return;
    }

    const messageText = extractMessageText(ctx);
    const { valid, amount } = parseAmountFromArgs(messageText);

    if (!valid) {
      const currentBalance = accountManager.retrieveBalance(userId);
      accountManager.initiateConversation(userId, 'withdraw');
      ctx.reply(MESSAGES.WITHDRAW_PROMPT(currentBalance));
      return;
    }

    const result = accountManager.deductFunds(userId, amount);

    if (result.successful) {
      ctx.reply(`✅ ${result.notification}`);
    } else {
      ctx.reply(`❌ ${result.notification}`);
    }
  } catch (error) {
    console.error('Withdraw operation error:', error);
    ctx.reply(MESSAGES.ERROR_WITHDRAW);
  }
});

// Command handler: /transactions
botInstance.command('transactions', (ctx: Context) => {
  try {
    const userId = extractUserId(ctx);

    if (!userId) {
      ctx.reply(MESSAGES.INVALID_USER);
      return;
    }

    const records = accountManager.fetchTransactionHistory(userId, 5);

    if (records.length === 0) {
      ctx.reply(MESSAGES.NO_TRANSACTIONS);
      return;
    }

    const formattedHistory = formatTransactionHistory(records);
    ctx.reply(formattedHistory);
  } catch (error) {
    console.error('Transaction history error:', error);
    ctx.reply(MESSAGES.ERROR_TRANSACTIONS);
  }
});

// Text message handler for interactive mode
botInstance.on('text', (ctx: Context) => {
  const textContent = extractMessageText(ctx);
  const userId = extractUserId(ctx);

  if (!userId) {
    ctx.reply(MESSAGES.INVALID_USER);
    return;
  }

  if (textContent.startsWith('/')) {
    return;
  }

  const activeConversation = accountManager.retrieveConversationState(userId);

  if (!activeConversation) {
    ctx.reply(MESSAGES.UNKNOWN_COMMAND);
    return;
  }

  const { valid, amount } = parseAmountFromText(textContent);

  if (!valid) {
    ctx.reply(MESSAGES.INVALID_AMOUNT + (activeConversation === 'fund' ? '50' : '25'));
    return;
  }

  if (activeConversation === 'fund') {
    const result = accountManager.depositFunds(userId, amount);
    accountManager.terminateConversation(userId);

    if (result.successful) {
      ctx.reply(`✅ ${result.notification}`);
    } else {
      ctx.reply(`❌ ${result.notification}`);
    }
  } else if (activeConversation === 'withdraw') {
    const result = accountManager.deductFunds(userId, amount);
    accountManager.terminateConversation(userId);

    if (result.successful) {
      ctx.reply(`✅ ${result.notification}`);
    } else {
      ctx.reply(`❌ ${result.notification}`);
    }
  }
});

// Global error handler
botInstance.catch((err: any, ctx: Context) => {
  console.error('Unexpected bot error:', err);
  ctx.reply('❌ An unexpected error occurred. Please try again later.');
});

// Validate environment and launch bot
if (!process.env.BOT_TOKEN) {
  console.error('❌ BOT_TOKEN environment variable is required.');
  process.exit(1);
}

console.log('🤖 Initializing Wallet Bot...');
botInstance.launch();

// Graceful shutdown handlers
process.once('SIGINT', () => botInstance.stop('SIGINT'));
process.once('SIGTERM', () => botInstance.stop('SIGTERM'));

console.log('✅ Wallet Bot is now active and listening for commands!');
