// src/lib/actions.ts
import { getApi } from "./polkadot";
import { getContract } from "./contract";
// (extension-dapp imports moved inside functions)

// READ: get()
export async function readValue(): Promise<boolean> {
  if (typeof window === "undefined") {
    throw new Error("readValue can only be called on the client side");
  }
  const api = await getApi();
  const contract = await getContract();

  const caller = contract.address.toString();

  const { output } = await contract.query.get(caller, {
    gasLimit: api.registry.createType("WeightV2", {
      refTime: 0,
      proofSize: 0,
    }) as unknown as any, // Cast to satisfy type
  });

  // Always return a boolean, default to false if output is missing
  if (output === undefined || output === null) return false;
  const human = output.toHuman();
  if (typeof human === "boolean") return human;
  if (typeof human === "string") return human.toLowerCase() === "true";
  return false;
}

// WRITE: flip()
export async function flipValue(userAddress: string): Promise<void> {
  if (typeof window === "undefined") {
    throw new Error("flipValue can only be called on the client side");
  }
  const api = await getApi();
  const contract = await getContract();

  const { web3Enable, web3FromAddress } = await import("@polkadot/extension-dapp");
  await web3Enable("my-dapp");
  const injector = await web3FromAddress(userAddress);

  return new Promise((resolve, reject) => {
    contract.tx.flip(
      {
        gasLimit: api.registry.createType("WeightV2", {
          refTime: 0,
          proofSize: 0,
        }) as unknown as any, // Cast to satisfy type
        value: 0,
      }
    )
    .signAndSend(
      userAddress,
      { signer: injector.signer },
      (result) => {
        if (result.status.isInBlock) {
          resolve();
        }
      }
    )
    .catch(reject);
  });
}

// WALLET: connect extension
export async function connectWallet(): Promise<string | null> {
  if (typeof window === "undefined") {
    throw new Error("connectWallet can only be called on the client side");
  }
  const { web3Enable, web3Accounts } = await import("@polkadot/extension-dapp");
  await web3Enable("my-dapp");
  const accounts = await web3Accounts();

  if (accounts.length === 0) return null;

  return accounts[0].address;
}
