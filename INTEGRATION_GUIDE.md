# Supply Chain + Inventory Integration Guide

## Overview
Integrating QUANTUM-STASH inventory management system with blockchain supply chain features and Privy authentication.

## Phase 1: Setup Privy Authentication (Replace NextAuth)

### 1. Install Privy Dependencies
```bash
cd Gen2.0/sme_block
npm install --legacy-peer-deps @privy-io/react-auth @privy-io/wagmi viem wagmi @tanstack/react-query permissionless
```

### 2. Update Environment Variables
Add to `.env`:
```env
# Privy Configuration
NEXT_PUBLIC_PRIVY_APP_ID=cml7gdq0v004plb0c9w5x514c
NEXT_PUBLIC_PIMLICO_API_KEY=pim_GqdbdAFqfXCWbviYXbmz3J
NEXT_PUBLIC_CONTRACT_ADDRESS=0x6d97375F18e67F3aB916e5FaEc2562Ef683A9472
NEXT_PUBLIC_POLYGON_RPC=https://rpc-amoy.polygon.technology

# Keep existing database config
DATABASE_URI=postgresql://neondb_owner:npg_dXal6RWJ2xLb@ep-curly-cell-a17j36ce-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

# IPFS/Pinata
PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Create Privy Provider
Create `src/providers/privy-provider.tsx`:
```typescript
"use client"

import { PrivyProvider } from '@privy-io/react-auth'
import { WagmiProvider } from '@privy-io/wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { polygonAmoy } from 'viem/chains'
import { http } from 'viem'
import { createConfig } from 'wagmi'

const config = createConfig({
  chains: [polygonAmoy],
  transports: {
    [polygonAmoy.id]: http(),
  },
})

const queryClient = new QueryClient()

export function PrivyAuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
      config={{
        loginMethods: ['email', 'wallet', 'google'],
        appearance: {
          theme: 'light',
          accentColor: '#676FFF',
        },
        embeddedWallets: {
          createOnLogin: 'users-without-wallets',
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <WagmiProvider config={config}>
          {children}
        </WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  )
}
```

### 4. Update Root Layout
Modify `src/app/layout.tsx` to use Privy instead of NextAuth session provider.

### 5. Replace Auth Actions
- Remove `src/auth.ts` (NextAuth config)
- Update `src/actions/auth.ts` to use Privy hooks
- Modify signin/signup pages to use Privy's `useLogin()` hook

## Phase 2: Add Blockchain Supply Chain Features

### 1. Create Supply Chain Schema
Add to `src/db/schema/index.ts`:
```typescript
export const supplyChainOrders = pgTable("supply_chain_orders", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  customerId: text("customer_id").notNull(),
  vendorId: text("vendor_id").notNull(),
  ipfsHash: text("ipfs_hash").notNull(),
  secretHash: text("secret_hash").notNull(),
  status: text("status").default("pending"), // pending, accepted, verified
  txHash: text("tx_hash"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})
```

### 2. Create Blockchain Service
Create `src/services/blockchain.ts`:
```typescript
import { createPublicClient, createWalletClient, http } from 'viem'
import { polygonAmoy } from 'viem/chains'
import { privateKeyToAccount } from 'viem/accounts'

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`
const CONTRACT_ABI = [/* Add your contract ABI */]

export class BlockchainService {
  // Contract interaction methods
  async createOrder(vendorId: string, ipfsHash: string, secretKey: string) {
    // Implementation
  }
  
  async acceptOrder(orderId: number) {
    // Implementation
  }
  
  async verifyDelivery(orderId: number, secretKey: string) {
    // Implementation
  }
}
```

### 3. Create IPFS Service Integration
Copy `services/ipfsService.js` to `src/services/ipfs.ts` and convert to TypeScript.

### 4. Add Supply Chain Pages
Create new pages under `src/app/(app)/app/supply-chain/`:
- `orders/page.tsx` - List all orders
- `orders/new-order/page.tsx` - Create new order
- `orders/[orderId]/page.tsx` - Order details

## Phase 3: Integrate Inventory with Supply Chain

### 1. Link Items to Orders
- Add supply chain order creation from inventory items
- Track item movement through blockchain orders
- Update inventory quantities based on order status

### 2. Add Blockchain Status to Items
- Show blockchain verification status on item cards
- Display IPFS links for order details
- Show transaction hashes

## Phase 4: UI Updates

### 1. Add Supply Chain Navigation
Update `src/data/nav-items-app.ts` to include supply chain menu items.

### 2. Create Supply Chain Components
- `OrderCard.tsx` - Display order information
- `BlockchainStatus.tsx` - Show transaction status
- `IPFSViewer.tsx` - View IPFS stored data

## Quick Start Commands

```bash
# Install dependencies
cd Gen2.0/sme_block
npm install --legacy-peer-deps

# Copy QUANTUM-STASH to new project structure
# (Already backed up in frontend/src_backup)

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

## Key Files to Modify

1. **Authentication**:
   - `src/app/layout.tsx` - Add Privy provider
   - `src/app/(auth)/signin/page.tsx` - Use Privy login
   - `src/app/(auth)/signup/page.tsx` - Use Privy signup
   - `src/actions/auth.ts` - Replace NextAuth logic

2. **Database**:
   - `src/db/schema/index.ts` - Add supply chain tables
   - `src/db/prepared/*.ts` - Add prepared statements

3. **Services**:
   - `src/services/blockchain.ts` - New file
   - `src/services/ipfs.ts` - New file

4. **Components**:
   - `src/components/supply-chain/*` - New directory

## Testing

1. Test Privy authentication
2. Test IPFS upload/retrieval
3. Test blockchain order creation
4. Test inventory integration

## Notes

- Keep existing QUANTUM-STASH database schema
- Privy handles wallet creation automatically
- Use Pimlico for gasless transactions
- IPFS stores order details off-chain
- Blockchain stores order references and status
