import { Link } from 'react-router-dom';

export default function BrandLogo() {
  return (
    <Link to="/" aria-label="PHYVERR home" className="brand-mark shrink-0">
      <span className="text-brand">PHY</span><span className="text-black">VERR</span>
    </Link>
  );
}
