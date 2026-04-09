# ShreeToken Staking Project

A complete blockchain staking platform built with Solidity, Hardhat, and React.

## Project Structure
- `/contracts`: Solidity smart contracts (SHT Token & Staking).
- `/scripts`: Deployment scripts for Base Sepolia Testnet.
- `/frontend`: React dashboard for interacting with the contracts.

## How to Run

### 1. Smart Contracts & Deployment
1. Navigate to the root directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` and add your `PRIVATE_KEY` and `SEPOLIA_RPC_URL=https://rpc.ankr.com/eth_sepolia
PRIVATE_KEY=your_private_key_here
4. Compile the contracts:
   ```bash
   npx hardhat compile
   ```
5. Deploy to Ethereum Sepolia:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```
6. **Important**: Copy the deployed `ShreeToken` and `StakingContract` addresses from the console.

### 2. Frontend Setup
1. Navigate to the `/frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Open `src/constants.js` and paste your deployed contract addresses.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and connect MetaMask (ensure you are on Base Sepolia).

## Features
- **Fixed Rewards**: Stake for 1, 3, or 12 months for 5%, 10%, or 20% rewards.
- **Security**: Implements Checks-Effects-Interactions and Reentrancy protection.
- **Premium UI**: Modern dark-themed dashboard with glassmorphism and smooth animations.

## Requirements
- Node.js & npm
- MetaMask Wallet
- Base Sepolia Testnet ETH (for gas)
