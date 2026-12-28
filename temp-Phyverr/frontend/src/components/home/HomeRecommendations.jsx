import { useAuth } from '../context/AuthContext';
import {
  BookOpen,
  Camera,
  Code2,
  Hammer,
  Palette,
  Sparkles,
} from 'lucide-react';

// The frontend does not currently contain a shared category catalogue.
// Keep this small presentation list in one place until it is supplied by the categories API.
const recommendedCategories = [
  { label: 'Design & Creative', detail: 'Make your ideas stand out', icon: Palette },
  { label: 'Teaching', detail: 'Learn from local experts', icon: BookOpen },
  { label: 'Home Services', detail: 'Help around your home', icon: Hammer },
  { label: 'Digital & Tech', detail: 'Build something great', icon: Code2 },
  { label: 'Photography', detail: 'Capture the moments', icon: Camera },
  { label: 'Explore services', detail: 'Find your next solution', icon: Sparkles },
];

function getUsername(user) {
  if (!user) return '';

  const firstName = user.firstName?.trim();
  if (firstName) return firstName;

  const username = user.username?.trim();
  if (username) return username;

  const name = user.name?.trim();
  if (name) return name.split(/\s+/)[0];

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return fullName ? fullName.split(/\s+/)[0] : '';
}

export default function HomeRecommendations() {
  const { user, isAuthenticated } = useAuth();
  const username = getUsername(user);

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 xl:px-10">
      <div className="grid h-auto min-h-[266px] grid-rows-[133px_auto] sm:h-[266px] sm:grid-rows-[133px_133px]">
        <div className="relative flex min-w-0 items-center overflow-hidden rounded-b-none rounded-t-2xl border border-b-0 border-[#dcefe2] bg-gradient-to-b from-[#f4fff7] via-[#ecfaef] to-[#e3f5e8] px-5 sm:px-8">
          <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border-[26px] border-white/35 sm:right-12 sm:h-56 sm:w-56" />
          <div className="pointer-events-none absolute right-28 top-8 hidden h-20 w-20 rounded-full bg-white/35 blur-2xl sm:block" />
          <div className="relative z-10 min-w-0">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#25834a] sm:text-[11px]">
              Your next great find starts here
            </p>
            <h1 className="truncate text-[25px] font-extrabold leading-tight tracking-[-0.045em] text-[#101b13] sm:text-[30px]">
              {isAuthenticated && username
                ? `Welcome back, ${username}`
                : 'Welcome to PHYVERR'}
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-5 text-[#52665a] sm:text-[13px]">
              {isAuthenticated
                ? 'Discover trusted people and services for everything you want to get done.'
                : 'Discover trusted local and digital services, all in one place.'}
            </p>
          </div>
          <div className="relative z-10 ml-auto hidden shrink-0 items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-semibold text-[#287346] shadow-sm md:flex">
            <Sparkles size={15} />
            Made for your everyday
          </div>
        </div>

        <div className="min-w-0 border-x border-b border-[#e9ecea] bg-white px-1 pb-4 pt-4 sm:overflow-hidden sm:rounded-b-2xl sm:px-5 sm:pb-3 sm:pt-3">
          <div className="mb-3 flex items-center justify-between px-2 sm:mb-2">
            <h2 className="text-[13px] font-bold tracking-[-0.02em] text-gray-950 sm:text-sm">
              Recommended for you
            </h2>
            <span className="hidden text-[11px] font-medium text-gray-400 sm:block">
              Explore what you need
            </span>
          </div>

          <div
            className="flex min-w-0 gap-2 overflow-x-auto px-2 pb-1 sm:gap-3 sm:overflow-x-auto"
            aria-label="Recommended service categories"
          >
            {recommendedCategories.map(({ label, detail, icon: Icon }) => (
              <button
                key={label}
                type="button"
                className="group flex min-w-[148px] shrink-0 items-center gap-2.5 rounded-xl border border-gray-100 bg-[#fcfdfc] px-3 py-2 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#c8e9d2] hover:bg-[#f5fcf7] hover:shadow-[0_5px_18px_rgba(20,80,40,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB954]/40 sm:min-w-[176px] sm:gap-3 sm:px-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#edf8f0] text-[#238448] transition-colors group-hover:bg-[#1DB954] group-hover:text-white">
                  <Icon size={17} strokeWidth={1.9} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-bold text-gray-900 sm:text-xs">
                    {label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-gray-500">
                    {detail}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
