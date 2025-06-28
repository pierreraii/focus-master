# WealthSpot - Personal Finance Tracker

## Overview
WealthSpot is a mobile application designed to help users track and manage their personal finances, investments, and assets across multiple accounts and currencies. The app provides a clear overview of your financial situation with real-time currency conversion and visual representations of your portfolio distribution.

## Key Features

### 1. Multi-Account Management
- Track various types of financial accounts including:
  - Brokerage accounts
  - Bank accounts
  - Pension funds
  - Other financial instruments
- View all accounts in one unified dashboard

### 2. Asset Tracking
- Monitor different types of assets:
  - Cash holdings
  - Savings
  - Investment portfolios
  - Cryptocurrencies
  - Physical assets
  - Debts and liabilities
- Track asset values and performance over time

### 3. Multi-Currency Support
- Native support for multiple currencies (USD, GBP, EUR)
- Real-time currency conversion
- Set a primary currency for consolidated reporting
- Automatic foreign exchange rate updates

### 4. Visual Analytics
- Interactive pie charts showing portfolio distribution
- Visual breakdown of assets by type and location
- Net worth tracking
- Debt-to-asset ratio visualization

### 5. Data Management
- Local storage for privacy and offline access
- Data backup and restore functionality
- Easy addition and modification of accounts and assets

## Data Structure

### Groups
Groups represent different financial institutions or account categories:
```typescript
type Group = {
  id: string;          // Unique identifier
  name: string;        // Display name (e.g., "Chase UK", "IBKR US")
  type: "broker" | "bank" | "pension" | "other";  // Category of the account
}
```

### Items
Items represent individual financial assets or liabilities:
```typescript
type Item = {
  id: string;          // Unique identifier
  group: string;       // ID of the parent group
  value: number;       // Monetary value
  currency: string;    // Currency code (e.g., "USD", "GBP", "EUR")
  type: "Cash" | "Savings" | "Shares" | "Item" | "Other" | "Crypto" | "Debt";
  interestRate?: number;  // Optional interest rate for interest-bearing assets
  discountRate?: number;  // Optional discount rate for liabilities
  label?: string;        // Optional custom label
}
```

### Currencies
Supported currencies with their display properties:
```typescript
type Currency = {
  label: string;    // Full name (e.g., "US Dollar")
  value: string;    // ISO code (e.g., "USD")
  symbol: string;   // Currency symbol (e.g., "$")
}
```

## Application Logic

### Data Management
- All data is stored locally on the device using AsyncStorage
- Automatic data persistence between app sessions
- Manual backup and restore functionality
- Sample data pre-loaded for first-time users

### Currency Conversion
- Real-time exchange rate fetching
- Automatic conversion of all values to the selected primary currency
- Support for custom exchange rate updates
- Fallback to stored rates when offline

### Financial Calculations
- Net worth calculation (total assets - total liabilities)
- Portfolio allocation by asset type and location
- Interest and discount rate application
- Performance tracking over time

## User Interface

### Main Screens
1. **Overview**
   - Summary of total assets and liabilities
   - Portfolio distribution charts
   - Net worth calculation
   - Quick access to recent transactions

2. **Manage**
   - List of all accounts and assets
   - Add/edit/delete functionality
   - Bulk operations

3. **Settings**
   - Currency selection
   - Data backup/restore
   - App preferences

## Technical Stack
- Built with React Native and Expo for cross-platform compatibility
- Uses Tamagui for UI components and theming
- React Navigation for screen management
- React Native Chart Kit for data visualization
- AsyncStorage for local data persistence

## Getting Started
1. Install dependencies: `yarn install`
2. Start the development server: `yarn start`
3. Run on iOS: `yarn ios` or Android: `yarn android`

## Future Enhancements
- Cloud synchronization
- Transaction history and categorization
- Budgeting tools
- Investment performance analytics
- Receipt scanning and expense tracking
- Multi-user support for families
- Integration with financial institutions via APIs
