# Telegram Virtual Wallet Bot

A TypeScript-based Telegram bot that provides simulated banking functionality for educational and demonstration purposes.

## Features

This bot simulates a complete wallet management system with the following capabilities:

- **Account Balance Tracking**: Real-time balance monitoring
- **Deposit Operations**: Add virtual funds with validation
- **Withdrawal Operations**: Remove funds with balance verification
- **Transaction Logging**: Maintain history of all account activities
- **Interactive Mode**: Support for both direct commands and conversational flows
- **Session Management**: Automatic timeout for incomplete interactions
- **Input Sanitization**: Comprehensive validation of all user inputs
- **Error Recovery**: Graceful handling of edge cases and errors

## Technology Overview

- **Platform**: Node.js (v14+)
- **Language**: TypeScript with strict type checking
- **Framework**: Telegraf (Telegram Bot API)
- **Configuration**: Environment-based with dotenv
- **Storage**: In-memory (volatile)

## Prerequisites

Ensure you have the following installed:

- Node.js version 14 or higher
- npm or yarn package manager
- A valid Telegram Bot Token (obtain from [@BotFather](https://t.me/BotFather))

## Installation

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd payecards-assessment
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Add your bot token to the `.env` file:

```
BOT_TOKEN=your_bot_token_from_botfather
```

### Step 4: Obtain Bot Token

1. Open Telegram and search for [@BotFather](https://t.me/BotFather)
2. Send the `/newbot` command
3. Follow the prompts to name your bot
4. Copy the provided token into your `.env` file

## Running the Application

### Development Mode

Start the bot with auto-reload on file changes:

```bash
npm run dev
```

### Production Mode

Build and run the compiled version:

```bash
npm run build
npm start
```

## Available Commands

### Command Reference

| Command | Description | Usage Examples |
|---------|-------------|----------------|
| `/start` | Initialize bot and show welcome message | `/start` |
| `/balance` | Display current account balance | `/balance` |
| `/fund` | Add money to account | `/fund 100` or `/fund` |
| `/withdraw` | Remove money from account | `/withdraw 50` or `/withdraw` |
| `/transactions` | View recent transaction history (last 5) | `/transactions` |

### Usage Patterns

#### Direct Command Mode

Provide the amount directly in the command:

```
/fund 150
/withdraw 75
```

#### Interactive Mode

Omit the amount to enter conversational mode:

```
User: /fund
Bot: 💵 Please enter the deposit amount:
     Format: 50 or 100.50
User: 150
Bot: ✅ Deposited $150.00. Balance: $150.00
```

## Application Structure

```
payecards-assessment/
├── src/
│   ├── index.ts              # Bot initialization and command handlers
│   ├── walletService.ts      # Account management logic
│   └── types.ts              # TypeScript type definitions
├── dist/                     # Compiled JavaScript output
├── node_modules/             # Dependencies
├── .env                      # Environment configuration (create this)
├── .env.example              # Environment template
├── package.json              # Project metadata and scripts
├── tsconfig.json             # TypeScript compiler configuration
└── README.md                # Project documentation
```

## Code Architecture

### Type System (`types.ts`)

Defines the data structures for:
- Financial records and operations
- User account information
- Conversation state management
- Storage interfaces

### Account Manager (`walletService.ts`)

Implements business logic for:
- Account creation and retrieval
- Deposit and withdrawal operations
- Transaction history management
- Session state tracking
- Input validation

### Bot Controller (`index.ts`)

Handles:
- Command routing and parsing
- User interaction flows
- Message formatting
- Error handling and logging

## Security & Validation

### Input Validation

- **Format Checking**: Only accepts properly formatted numeric values
- **Range Validation**: Ensures positive amounts only
- **Deposit Limits**: Maximum single deposit of $10,000
- **Balance Verification**: Prevents overdrafts on withdrawals

### Session Security

- **Timeout Protection**: Conversations expire after 5 minutes of inactivity
- **User Isolation**: Each Telegram user has a separate account
- **State Management**: Prevents cross-user session interference

### Data Handling

- **No Persistence**: All data stored in memory (cleared on restart)
- **User Identification**: Uses Telegram's built-in user ID system
- **No External Calls**: No third-party API dependencies

## Limitations

This is a **simulation environment** with the following constraints:

- No real financial transactions
- No data persistence (memory-only storage)
- Single-instance deployment (not horizontally scalable)
- No database integration
- No transaction rollback capability
- Limited to Telegram platform

## Development Scripts

```bash
# Start development server with auto-reload
npm run dev

# Compile TypeScript to JavaScript
npm run build

# Run compiled application
npm start

# Run tests (placeholder)
npm test
```

## Error Handling

The bot implements comprehensive error handling:

- **User Errors**: Validation errors with helpful messages
- **System Errors**: Graceful degradation with user notification
- **Logging**: Console output for debugging
- **Recovery**: Automatic session cleanup on errors

## Examples

### Checking Balance

```
User: /balance
Bot: 💰 Your current balance is $0.00
```

### Making a Deposit

```
User: /fund 250
Bot: ✅ Deposited $250.00. Balance: $250.00
```

### Making a Withdrawal

```
User: /withdraw 100
Bot: ✅ Withdrew $100.00. Balance: $150.00
```

### Viewing Transaction History

```
User: /transactions
Bot: 📊 Recent Transaction History:

     💵 +$250.00
        Added $250.00 to account
        1/31/2025 at 2:30:45 PM

     💸 -$100.00
        Removed $100.00 from account
        1/31/2025 at 2:31:12 PM
```

### Interactive Withdrawal Flow

```
User: /withdraw
Bot: 💸 Please enter the withdrawal amount:
     Current Balance: $150.00
     Format: 25 or 50.75
User: 50
Bot: ✅ Withdrew $50.00. Balance: $100.00
```

## Troubleshooting

### Bot Not Responding

- Verify `BOT_TOKEN` is correctly set in `.env`
- Ensure only one instance of the bot is running
- Check network connectivity
- Review console logs for errors

### Invalid Token Error

- Confirm token is copied correctly from BotFather
- Ensure no extra spaces in `.env` file
- Restart bot after updating token

### Commands Not Working

- Start with `/start` to initialize
- Use exact command formats as documented
- Check for typos in command names

## Support

For issues or questions:

1. Check this README for solutions
2. Review console output for error details
3. Ensure all prerequisites are met
4. Verify environment configuration

## Disclaimer

This application is for **educational and demonstration purposes only**. It does not handle real money, connect to payment processors, or store data permanently. All operations are simulated within the bot's runtime memory.
