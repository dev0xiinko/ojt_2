// src/lib/contract.ts
import metadata from "@/contacts/helloWorld.json";
import { ContractPromise } from "@polkadot/api-contract";
import { getApi } from "./polkadot";

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

export async function getContract(): Promise<ContractPromise> {
  const api = await getApi();
  return new ContractPromise(api, metadata as any, CONTRACT_ADDRESS);
}
