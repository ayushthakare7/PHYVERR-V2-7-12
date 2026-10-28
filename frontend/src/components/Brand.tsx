import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

interface BrandProps {
  compact?: boolean;
}

export function Brand({ compact = false }: BrandProps) {
  return (
    <Link to="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="PHYVERR home">
      <span className="brand-mark"><Sparkles size={18} strokeWidth={1.8} /></span>
      <span className="brand-word">PHYVERR<span className="brand-period">.</span></span>
    </Link>
  );
}