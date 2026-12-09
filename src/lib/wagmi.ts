// Configuration des portefeuilles : BNB Smart Chain et Ethereum.
import { createConfig, http } from "wagmi";
import { bsc, mainnet } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";

const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID;

export const wagmiConfig = createConfig({
  chains: [bsc, mainnet],
  connectors: [
    injected(), // Trust Wallet, TokenPocket, MetaMask dans leur navigateur intégré
    ...(projectId ? [walletConnect({ projectId })] : []), // connexion depuis un autre navigateur
  ],
  transports: { [bsc.id]: http(), [mainnet.id]: http() },
  ssr: true,
});
