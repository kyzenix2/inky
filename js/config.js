/* =========================================================
   Inky ($INKY) - Ink Chain site config
   To go live, edit ONLY this file:
     - CA:     set to the Ink Chain token address, e.g. "0x..."  (keep "TBA" until launch)
     - X_URL:  official X account URL   (leave "" to keep hidden)
     - TG_URL: official Telegram URL    (leave "" to keep hidden)
   Explorer / DexScreener links switch to the token automatically once CA is a valid 0x address.
   ========================================================= */
window.INKY_CONFIG = {
  NAME: "Inky",
  TICKER: "INKY",
  CHAIN: "Ink",
  CHAIN_ID: 57073,

  CA: "0x5b4a505c5cd2122c7baafb98d36506ab067e8e50",
  X_URL: "https://x.com/inky_on_X",
  TG_URL: "",

  // Ink Chain links
  RPC_URL: "https://rpc-gel.inkonchain.com",
  EXPLORER_BASE: "https://explorer.inkonchain.com/token/",
  DEXSCREENER_BASE: "https://dexscreener.com/ink/",
  BRIDGE_URL: "https://inkonchain.com/bridge"
};
