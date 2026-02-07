
import { ethers } from 'ethers';

import dotenv from 'dotenv';


dotenv.config();


class BlockchainService {

  private provider: ethers.JsonRpcProvider;

  private etherscanApiKey: string;


  constructor() {

    const rpcUrl = process.env.ETHEREUM_RPC_URL;

    if (!rpcUrl) {

      throw new Error('ETHEREUM_RPC_URL not found in environment variables');

    }


    this.provider = new ethers.JsonRpcProvider(rpcUrl);

    this.etherscanApiKey = process.env.ETHERSCAN_API_KEY || '';

  }


  // Test connection

  async testConnection(): Promise<boolean> {

    try {

      const blockNumber = await this.provider.getBlockNumber();

      console.log(`✅ Connected to Ethereum! Current block: ${blockNumber}`);

      return true;

    } catch (error) {

      console.error('❌ Failed to connect to Ethereum:', error);

      return false;

    }

  }


  // Get latest block number

  async getBlockNumber(): Promise<number> {

    return await this.provider.getBlockNumber();

  }


  // Get wallet balance

  async getWalletBalance(address: string): Promise<string> {

    const balance = await this.provider.getBalance(address);

    return ethers.formatEther(balance);

  }


  // Get transaction count for wallet

  async getTransactionCount(address: string): Promise<number> {

    return await this.provider.getTransactionCount(address);

  }


  // Get transaction details

  async getTransaction(txHash: string) {

    return await this.provider.getTransaction(txHash);

  }


  // Get contract code (to check if address is contract)

  async getCode(address: string): Promise<string> {

    return await this.provider.getCode(address);

  }


  // Check if address is a contract

  async isContract(address: string): Promise<boolean> {

    const code = await this.getCode(address);

    return code !== '0x';

  }

}


export default new BlockchainService();

