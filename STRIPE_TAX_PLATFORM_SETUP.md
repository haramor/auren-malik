# Stripe Tax Platform Setup

## Overview

This document outlines the changes made to move Stripe Tax from individual connect accounts to the platform account level.

## Changes Made

### 1. Checkout Route (`src/app/api/stripe/checkout/route.ts`)

- **Removed**: Connect account tax capability checks
- **Removed**: Manual 8% tax calculation and line item addition
- **Added**: Platform-level automatic tax enabled by default
- **Updated**: Email template to show "Calculated at checkout" for tax and total

### 2. Webhook Handler (`src/app/api/stripe/webhook/route.ts`)

- **Simplified**: Tax calculation logic to always use platform-level Stripe Tax
- **Removed**: Manual tax fallback logic
- **Updated**: Logging to reflect platform-level tax handling

### 3. Taxes Dashboard (`src/app/(user)/taxes/_components/taxesDashboard.tsx`)

- **Removed**: Connect account tax settings components
- **Removed**: Tax registrations components
- **Removed**: Tax documents components
- **Added**: Informational card explaining platform-level tax handling

### 4. Account Session (`src/app/api/stripe/account-session/route.ts`)

- **Removed**: Tax settings component from connect account onboarding
- **Removed**: Tax registrations component from connect account onboarding

## Benefits

1. **Simplified Setup**: Site owners no longer need to configure tax settings individually
2. **Consistent Tax Calculation**: All transactions use the same tax calculation logic
3. **Reduced Complexity**: Fewer components and configurations to maintain
4. **Better Compliance**: Platform-level tax ensures consistent compliance across all sites

## Requirements

To enable this setup, you need to:

1. **Enable Stripe Tax on your platform account** in the Stripe Dashboard
2. **Configure tax settings** for your platform account (business address, tax registrations, etc.)
3. **Set up tax calculation rules** based on your business requirements

## Migration Notes

- Existing connect accounts will continue to work normally
- Tax will now be calculated at the platform level for all new transactions
- Historical transactions with manual tax will remain unchanged
- Site owners will see updated tax information in their dashboard

## Testing

After implementing these changes:

1. Test checkout flow with different customer locations
2. Verify tax calculation accuracy
3. Check webhook processing for tax amounts
4. Confirm email templates display correctly
5. Test with various product configurations
