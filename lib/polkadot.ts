// src/lib/polkadot.ts
import { ApiPromise, WsProvider } from "@polkadot/api";

let api: ApiPromise | null = null;

export async function getApi(): Promise<ApiPromise> {
  if (api) return api;

  const provider = new WsProvider("ws://127.0.0.1:9999"); // your node
  api = await ApiPromise.create({ provider });

  return api;
}
