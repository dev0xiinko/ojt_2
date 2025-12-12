
import { ApiPromise, WsProvider, Keyring } from '@polkadot/api';
import { ContractPromise } from '@polkadot/api-contract';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
const ABI_PATH = './contacts/helloWorld.json'; // adjust if needed
const WS_ENDPOINT = 'ws://127.0.0.1:9988'; // adjust if needed
const SEED = process.env.FLIPPER_SEED; // e.g. "//Alice" or your mnemonic

async function main() {
  const abi = JSON.parse(fs.readFileSync(ABI_PATH, 'utf8'));
  const provider = new WsProvider(WS_ENDPOINT);
  const api = await ApiPromise.create({ provider });

  const keyring = new Keyring({ type: 'sr25519' });
  const account = keyring.addFromUri(SEED);

  const contract = new ContractPromise(api, abi, CONTRACT_ADDRESS);

  // Estimate gas
  const { gasRequired } = await contract.query.flip(account.address, {
    value: 0,
    gasLimit: api.registry.createType('WeightV2', { refTime: 0, proofSize: 0 }),
  });

  // Send transaction
  const tx = contract.tx.flip(
    {
      value: 0,
      gasLimit: gasRequired,
    }
  );

  const unsub = await tx.signAndSend(account, (result) => {
    if (result.status.isInBlock) {
      console.log('Transaction included at blockHash', result.status.asInBlock.toHex());
      unsub();
      process.exit(0);
    } else if (result.isError) {
      console.error('Transaction failed:', result.status.toString());
      unsub();
      process.exit(1);
    }
  });
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});