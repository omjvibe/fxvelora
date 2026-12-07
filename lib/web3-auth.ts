"use client"

import { createClient } from "@/lib/supabase/client"

type EthereumProvider = {
  request: (args: { method: string }) => Promise<unknown>
}

export async function signInWithEthereumWallet() {
  const provider = (window as Window & { ethereum?: EthereumProvider }).ethereum
  if (!provider) {
    throw new Error("No Ethereum wallet was found. Install or enable a wallet extension.")
  }

  const accounts = await provider.request({ method: "eth_requestAccounts" })
  if (!Array.isArray(accounts) || typeof accounts[0] !== "string") {
    throw new Error("No Ethereum account is connected.")
  }

  const supabase = createClient()
  const { data, error } = await supabase.auth.signInWithWeb3({
    chain: "ethereum",
    statement: "Sign in to FXVelora.",
  })
  if (error) throw error

  const { error: profileError } = await supabase
    .from("users")
    .update({ wallet_address: accounts[0] })
    .eq("id", data.user.id)

  if (profileError) throw profileError
}
