import { Bell } from 'lucide-react';

export default function NotificationButton({ count = 0 }) {
  return (
    <button type="button" aria-label={count ? `Notifications, ${count} unread` : 'Notifications'} className="icon-button relative">
      <Bell size={19} strokeWidth={1.8} />
      {count > 0 && <span className="notification-dot" aria-hidden="true" />}
    </button>
  );
}
