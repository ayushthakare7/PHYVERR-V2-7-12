import { ArrowUpRight, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProviderButton({ onBecomeProvider, onDashboard, onProviderStatus }) {
  const { isProvider, isProviderPending } = useAuth();
  const label = isProviderPending ? 'Provider status' : isProvider ? 'Go to Dashboard' : 'Become a Service Provider';

  function handleClick() {
    if (isProviderPending) return onProviderStatus?.();
    if (isProvider) return onDashboard?.();
    return onBecomeProvider?.();
  }

  return (
    <button type="button" onClick={handleClick} className="provider-cta">
      <span>{label}</span>
      {isProvider ? <LayoutDashboard size={16} /> : <ArrowUpRight size={16} />}
    </button>
  );
}
