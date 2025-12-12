"use client";

import { useEffect, useState } from "react";
import { readValue, flipValue, connectWallet } from "@/lib/actions";

export default function Home() {
  const [value, setValue] = useState<boolean | null>(null);
  const [wallet, setWallet] = useState<string>("");
  const [flipSuccess, setFlipSuccess] = useState<boolean>(false);
  const [flipError, setFlipError] = useState<string>("");

  useEffect(() => {
    async function load() {
      const v = await readValue();
      setValue(v);
    }
    load();
  }, []);

  async function handleConnect() {
    const addr = await connectWallet();
    if (!addr) return alert("No wallet found");
    setWallet(addr);
  }

  async function handleFlip() {
    setFlipError("");
    if (!wallet) return alert("Connect wallet first");
    try {
      await flipValue(wallet);
      const v = await readValue();
      setValue(v);
      setFlipSuccess(true);
      setTimeout(() => setFlipSuccess(false), 2000);
    } catch (err: any) {
      setFlipError(err?.message || String(err));
      console.error("Flip error:", err);
    }
  }

  return (
    <main className="p-8 font-sans">
      <h1 className="text-2xl font-bold mb-4">XODE Test Contract</h1>

      <p className="mb-4"><strong>Value:</strong> {value === null ? "loading..." : value === true ? "True" : "False"}</p>

      {flipSuccess && (
        <div className="mb-4 p-3 rounded bg-green-100 text-green-800 border border-green-300 font-semibold animate-fade-in">
          Flip successful!
        </div>
      )}
      {flipError && (
        <div className="mb-4 p-3 rounded bg-red-100 text-red-800 border border-red-300 font-semibold">
          Flip error: {flipError}
        </div>
      )}

      <div className="mb-4 flex gap-4">
        <button
          onClick={handleConnect}
          className={`px-5 py-2 rounded font-bold text-white transition-opacity ${wallet ? 'bg-green-600 opacity-70' : 'bg-blue-700 hover:bg-blue-800'} mr-2`}
        >
          {wallet ? 'Wallet Connected' : 'Connect Wallet'}
        </button>
        <button
          onClick={handleFlip}
          className={`px-5 py-2 rounded font-bold text-white bg-orange-500 hover:bg-orange-600 transition-opacity ${!wallet ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={!wallet}
        >
          Flip
        </button>
      </div>

      {wallet && (
        <div className="mt-2 text-gray-700 text-sm">
          <strong>Connected Wallet:</strong> {wallet}
        </div>
      )}
    </main>
  );
}
