const { ApiPromise, WsProvider, Keyring } = require('@polkadot/api');
const { ContractPromise } = require('@polkadot/api-contract');
const fs = require('fs');
require('dotenv').config();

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

  // Read value
  const { output } = await contract.query.get(account.address, {
    value: 0,
    gasLimit: api.registry.createType('WeightV2', { refTime: 0, proofSize: 0 }),
  });

  if (output) {
    console.log('Current value:', output.toHuman());
  } else {
    console.log('No output from contract.');
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
