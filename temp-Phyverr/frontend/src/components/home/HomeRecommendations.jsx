import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  Camera,
  Code2,
  Hammer,
  Palette,
  Sparkles,
  ArrowRight,
  PenTool,
  Megaphone,
  BriefcaseBusiness,
} from 'lucide-react';

const recommendedCategories = [
  { id: 'design', label: 'Graphics & Design', detail: 'Design that stands out', icon: Palette },
  { id: 'programming', label: 'Programming & Tech', detail: 'Build your next idea', icon: Code2 },
  { id: 'marketing', label: 'Digital Marketing', detail: 'Reach more people', icon: Megaphone },
  { id: 'writing', label: 'Writing & Translation', detail: 'Words that connect', icon: PenTool },
  { id: 'teaching', label: 'Teaching & Learning', detail: 'Learn from local experts', icon: BookOpen },
  { id: 'home', label: 'Home Services', detail: 'Get things fixed', icon: Hammer },
  { id: 'photography', label: 'Photography', detail: 'Capture the moments', icon: Camera },
  { id: 'business', label: 'Business Support', detail: 'Make work easier', icon: BriefcaseBusiness },
];

function getUsername(user) {
  if (!user) return '';
  const preferredName =
    user.username?.trim() ||
    user.firstName?.trim() ||
    user.name?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(' ').trim();

  return preferredName ? preferredName.split(/\s+/)[0] : '';
}

export default function HomeRecommendations() {
  const { user, isAuthenticated } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('');
  const username = getUsername(user);

  function handleCategorySelect(category) {
    setSelectedCategory(category.id);
    window.dispatchEvent(
      new CustomEvent('phyverr:categoryselect', {
        detail: { categoryId: category.id, categoryName: category.label },
      }),
    );
  }

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 xl:px-10">
      <div className="grid h-[266px] grid-rows-[133px_133px]">
        {/* Greeting panel: soft vertical green gradient, inspired by Fiverr's signed-in welcome area. */}
        <div className="relative isolate flex min-w-0 items-center overflow-hidden rounded-t-2xl border border-[#dcefe2] bg-gradient-to-b from-[#f5fff7] via-[#edf9f0] to-[#e2f4e7] px-5 sm:px-8">
          <div className="pointer-events-none absolute -right-12 -top-20 -z-10 h-56 w-56 rounded-full border-[28px] border-white/45 sm:right-20 sm:h-64 sm:w-64" />
          <div className="pointer-events-none absolute right-1/4 top-1/2 -z-10 h-28 w-28 -translate-y-1/2 rounded-full bg-white/60 blur-3xl" />
          <div className="min-w-0">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-[#27824a] sm:text-[11px]">
              Find the right people for the job
            </p>
            <h1 className="truncate text-[25px] font-extrabold leading-tight tracking-[-0.045em] text-[#101b13] sm:text-[30px]">
              {isAuthenticated && username ? `Welcome back, ${username}!` : 'Welcome to PHYVERR'}
            </h1>
            <p className="mt-1.5 max-w-xl text-[11px] leading-4 text-[#52665a] sm:text-[13px] sm:leading-5">
              {isAuthenticated
                ? 'What would you like to get done today? Find trusted services picked for you.'
                : 'Discover trusted local and digital services, all in one place.'}
            </p>
          </div>
          <div className="ml-auto hidden shrink-0 items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-semibold text-[#287346] shadow-sm md:flex">
            <Sparkles size={15} />
            Your ideas, made possible
          </div>
        </div>

        {/* Compact category rail, like Fiverr's recommended category shortcuts. */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-b-2xl border-x border-b border-[#e9ecea] bg-white px-3 pb-3 pt-3 sm:px-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-2">
              <h2 className="shrink-0 text-[13px] font-bold tracking-[-0.02em] text-gray-950 sm:text-sm">
                Recommended for you
              </h2>
              <span className="hidden truncate text-[11px] text-gray-400 sm:block">
                Explore popular categories
              </span>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('phyverr:explorecategories'))}
              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#25834a] transition hover:text-[#176c38]"
            >
              Explore all <ArrowRight size={13} />
            </button>
          </div>

          <div
            className="flex min-h-0 min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:thin] sm:gap-2.5"
            aria-label="Recommended service categories"
          >
            {recommendedCategories.map((category) => {
              const Icon = category.icon;
              const selected = selectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleCategorySelect(category)}
                  className={`group flex min-w-[154px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition duration-200 sm:min-w-[174px] sm:gap-3 sm:px-3.5 ${
                    selected
                      ? 'border-[#1DB954] bg-[#f0fbf3] shadow-[0_3px_12px_rgba(29,185,84,0.10)]'
                      : 'border-gray-100 bg-[#fcfdfc] hover:-translate-y-0.5 hover:border-[#c8e9d2] hover:bg-[#f5fcf7] hover:shadow-[0_5px_18px_rgba(20,80,40,0.07)]'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      selected
                        ? 'bg-[#1DB954] text-white'
                        : 'bg-[#edf8f0] text-[#238448] group-hover:bg-[#1DB954] group-hover:text-white'
                    }`}
                  >
                    <Icon size={17} strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-bold text-gray-900 sm:text-xs">
                      {category.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-gray-500">
                      {category.detail}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
