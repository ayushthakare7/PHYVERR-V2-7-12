import { useAuth } from '../../context/AuthContext';
import NotificationButton from './NotificationButton';
import ProfileMenu from './ProfileMenu';

export default function AuthSection({ onSignIn, onRegister }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="flex shrink-0 items-center gap-3">
        <button type="button" onClick={onSignIn} className="nav-text-button">Sign in</button>
        <button type="button" onClick={onRegister} className="hidden text-sm font-semibold text-gray-600 transition hover:text-black lg:inline-flex">Join</button>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-3">
      <NotificationButton count={user?.unreadNotifications || 0} />
      <ProfileMenu />
    </div>
  );
}
