import horizontal from "@/assets/bde-stan-logo-horizontal.png.asset.json";
import principal from "@/assets/bde-stan-logo-principal.png.asset.json";
import compact from "@/assets/bde-stan-logo-compact.png.asset.json";
import inverse from "@/assets/bde-stan-logo-inverse.png.asset.json";

const logos = { horizontal, principal, compact, inverse };

export function BdeLogo({ variant = "horizontal", className = "" }: {
  variant?: keyof typeof logos;
  className?: string;
}) {
  return <img src={logos[variant].url} alt="BDE STAN" className={`bde-logo bde-logo-${variant} ${className}`} />;
}