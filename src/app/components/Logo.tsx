// Logo LuxChain (image public/logo-luxchain.jpg). Affiché dans un cadre arrondi pour rester lisible sur tous les fonds.
import Image from "next/image";

export default function Logo({ height = 36, priority = false }: { height?: number; priority?: boolean }) {
  // Le fichier fait 1280 x 512 : largeur proportionnelle à la hauteur
  const width = Math.round(height * (1280 / 512));
  return (
    <Image
      src="/logo-luxchain.jpg"
      alt="LuxChain"
      width={width}
      height={height}
      priority={priority}
      style={{ height, width: "auto", borderRadius: height / 3, display: "block" }}
    />
  );
}
