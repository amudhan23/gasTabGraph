# Gas Tab Subgraph

A GraphQL subgraph for indexing session-based gas payment data on Arbitrum Sepolia testnet.

## Overview

This subgraph tracks gas payment sessions, allowing users to create sessions with spending caps and monitor gas charges across different transactions. It indexes events from the SessionManager smart contract to provide a comprehensive view of session-based gas payments.

## Entities

- **Session**: Mutable entity tracking active/closed sessions with spending caps and current usage
- **SessionOpened**: Immutable record of session creation events
- **SessionClosed**: Immutable record of session closure events  
- **SessionCharge**: Immutable record of individual gas charges within sessions

## Smart Contract

- **Network**: Arbitrum Sepolia
- **Contract Address**: `0x68ED21d30fE1733c0704eC07331E98cA04225Bea`
- **Start Block**: 80000000

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Generate types:
   ```bash
   npm run codegen
   ```

3. Build the subgraph:
   ```bash
   npm run build
   ```

4. Deploy to The Graph Studio:
   ```bash
   npm run deploy
   ```

## Development

The subgraph listens for the following events:
- `SessionOpened(indexed bytes32,indexed address,uint64,uint64)`
- `Charged(indexed bytes32,bytes32,uint32,uint64)`

Event handlers are implemented in `src/session-manager.ts`.

## GraphQL Schema

See `schema.graphql` for the complete entity definitions and relationships.

## License

ISC