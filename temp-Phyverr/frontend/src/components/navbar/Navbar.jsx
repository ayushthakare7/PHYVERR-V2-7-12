import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import LocationSelector from './LocationSelector';
import SearchBar from './SearchBar';
import AuthSection from './AuthSection';
import ProviderButton from './ProviderButton';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
        <div className="flex min-h-[76px] items-center gap-4 lg:gap-6">
          <BrandLogo />
          <div className="hidden shrink-0 md:block"><LocationSelector /></div>
          <div className="hidden min-w-[180px] flex-1 lg:block"><SearchBar /></div>
          <div className="ml-auto hidden shrink-0 items-center gap-5 lg:flex">
            <AuthSection onSignIn={() => console.info('Connect sign-in route here')} onRegister={() => console.info('Connect registration route here')} />
            <ProviderButton onBecomeProvider={() => console.info('Connect provider onboarding route here')} onDashboard={() => console.info('Connect provider dashboard route here')} onProviderStatus={() => console.info('Connect provider status route here')} />
          </div>
          <div className="ml-auto flex items-center gap-3 lg:hidden">
            <div className="hidden sm:block"><AuthSection onSignIn={() => console.info('Connect sign-in route here')} onRegister={() => console.info('Connect registration route here')} /></div>
            <button type="button" aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen((value) => !value)} className="icon-button">
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 pb-3 md:pb-4 lg:hidden">
          <div className="md:hidden"><LocationSelector /></div>
          <div className="min-w-0 flex-1"><SearchBar /></div>
        </div>
        {mobileOpen && (
          <div className="border-t border-gray-100 py-4 lg:hidden">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between sm:hidden"><AuthSection onSignIn={() => console.info('Connect sign-in route here')} onRegister={() => console.info('Connect registration route here')} /></div>
              <ProviderButton onBecomeProvider={() => console.info('Connect provider onboarding route here')} onDashboard={() => console.info('Connect provider dashboard route here')} onProviderStatus={() => console.info('Connect provider status route here')} />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
