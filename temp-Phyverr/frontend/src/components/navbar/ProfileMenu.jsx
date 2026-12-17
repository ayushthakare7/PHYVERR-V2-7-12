import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProfileMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const initials = [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('').toUpperCase() || 'U';

  useEffect(() => {
    function closeOnOutside(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return (
    <div className="relative" ref={rootRef}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="menu" aria-label="Open profile menu" className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
        {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-950 text-xs font-bold text-white">{initials}</span>}
        <ChevronDown size={15} className="hidden text-gray-500 sm:block" />
      </button>
      {open && (
        <div role="menu" className="dropdown-panel right-0 top-[calc(100%+12px)] w-64">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-950 text-xs font-bold text-white">{initials}</span>}
            <div className="min-w-0"><p className="truncate text-sm font-bold text-gray-950">{user?.firstName || 'Your'} {user?.lastName || 'profile'}</p><p className="truncate text-xs text-gray-500">{user?.email || ''}</p></div>
            <button type="button" onClick={() => setOpen(false)} className="icon-button ml-auto sm:hidden" aria-label="Close menu"><X size={16} /></button>
          </div>
          <button role="menuitem" type="button" className="menu-row mt-2"><UserRound size={17} /> My profile</button>
          <button role="menuitem" type="button" className="menu-row"><LayoutDashboard size={17} /> My bookings</button>
          <button role="menuitem" type="button" onClick={() => { signOut(); setOpen(false); }} className="menu-row text-gray-600"><LogOut size={17} /> Sign out</button>
        </div>
      )}
    </div>
  );
}
