import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, BarChart3, ChevronRight, Code2, Globe2, Grid2X2, Heart,
  Image as ImageIcon, Menu, Play, Search, Sparkles, UserRound, X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SignInPage, RegisterPage } from './pages/AuthPages';
import { Link, usePathname, useNavigate } from './utils/navigation';
import ProviderButton from './components/navbar/ProviderButton';

const categories = [
  { name: 'Graphics & Design', detail: 'Logo design, branding & more', icon: Sparkles },
  { name: 'Programming & Tech', detail: 'Websites, apps & automation', icon: Code2 },
  { name: 'Digital Marketing', detail: 'SEO, social media & ads', icon: BarChart3 },
  { name: 'Video & Animation', detail: 'Editing, motion & explainers', icon: Play },
];

const popularSearches = ['Logo design', 'Website development', 'Social media marketing', 'Video editing', 'SEO'];
const specialties = ['Brand identity', 'WordPress development', 'Short-form video', 'Marketing strategy'];

const services = [
  { title: 'I will design a modern logo for your business', seller: 'Alex Morgan', level: 'Level 2', rating: '4.9', reviews: '128', price: '$35' },
  { title: 'I will build a responsive WordPress website', seller: 'Jamie Chen', level: 'Top Rated', rating: '5.0', reviews: '214', price: '$120' },
  { title: 'I will edit short-form videos for Reels and TikTok', seller: 'Sam Rivera', level: 'Level 2', rating: '4.9', reviews: '96', price: '$45' },
  { title: 'I will audit your website and create an SEO plan', seller: 'Taylor Brooks', level: 'Level 1', rating: '4.8', reviews: '73', price: '$60' },
  { title: 'I will create a social media content strategy', seller: 'Jordan Lee', level: 'Level 2', rating: '4.9', reviews: '182', price: '$55' },
  { title: 'I will design a brand identity kit for your business', seller: 'Casey Patel', level: 'Top Rated', rating: '5.0', reviews: '308', price: '$95' },
];

const footerColumns = [
  { title: 'Categories', links: ['Graphics & Design', 'Programming & Tech', 'Digital Marketing', 'Video & Animation', 'Writing & Translation', 'Music & Audio'] },
  { title: 'For clients', links: ['How PHYVERR works', 'Customer support', 'Trust & safety', 'Browse freelancers', 'Post a project', 'Project guides'] },
  { title: 'For freelancers', links: ['Become a freelancer', 'Freelancer help center', 'Community hub', 'Forum', 'Events'] },
  { title: 'Business solutions', links: ['PHYVERR Pro', 'Project management', 'Talent matching', 'For agencies', 'Contact sales'] },
  { title: 'Company', links: ['About PHYVERR', 'Careers', 'Press & news', 'Partnerships', 'Terms of service', 'Privacy policy'] },
];

function Brand() {
  return <a className="brand" href="#top" aria-label="PHYVERR home">PHYVERR<span>.</span></a>;
}

function MarketplaceNav() {
  const { isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState('');
  const navCategories = ['Graphics & Design', 'Programming & Tech', 'Digital Marketing', 'Video & Animation', 'Writing & Translation', 'Music & Audio', 'Business'];

  function submitSearch(event) {
    event.preventDefault();
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
    window.dispatchEvent(new CustomEvent('phyverr-search', { detail: search }));
  }

  return (
    <header className="market-header" id="top">
      <div className="primary-nav">
        <Brand />
        <form className="top-search" role="search" onSubmit={submitSearch}>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="What service are you looking for?" aria-label="Search services" />
          <button aria-label="Search services" type="submit"><Search size={19} /></button>
        </form>
        <nav className="nav-actions" aria-label="Main navigation">
          <a href="#pro">Pro</a>
          <a href="#services">Explore</a>
          <a className="language-link" href="#language"><Globe2 size={15} /> English</a>
          {isAuthenticated ? <><ProviderButton onBecomeProvider={() => navigate('/provider/onboarding')} onDashboard={() => navigate('/provider/dashboard')} onProviderStatus={() => navigate('/provider/status')} /><button className="nav-signout" type="button" onClick={signOut}>Sign out</button></> : <><Link to="/signin">Sign in</Link><Link className="join-button" to="/register">Join</Link></>}
        </nav>
        <button className="mobile-menu-button" aria-label={mobileMenu ? 'Close menu' : 'Open menu'} onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button>
      </div>
      <div className="category-nav">
        <a className="all-categories" href="#categories"><Grid2X2 size={16} /> All categories</a>
        {navCategories.map((item) => <a href="#services" key={item}>{item}</a>)}
      </div>
      {mobileMenu && <div className="mobile-nav">
        <a href="#services" onClick={() => setMobileMenu(false)}>Explore services</a>
        <a href="#categories" onClick={() => setMobileMenu(false)}>All categories</a>
        <a href="#pro" onClick={() => setMobileMenu(false)}>PHYVERR Pro</a>
        {isAuthenticated ? <ProviderButton onBecomeProvider={() => { setMobileMenu(false); navigate('/provider/onboarding'); }} onDashboard={() => { setMobileMenu(false); navigate('/provider/dashboard'); }} onProviderStatus={() => { setMobileMenu(false); navigate('/provider/status'); }} /> : <><Link to="/register" onClick={() => setMobileMenu(false)}>Join PHYVERR</Link><Link to="/signin" onClick={() => setMobileMenu(false)}>Sign in</Link></>}
      </div>}
    </header>
  );
}

function CategoryCard({ category }) {
  const Icon = category.icon;
  return <a className="category-card" href="#services">
    <span className="category-icon"><Icon size={28} strokeWidth={1.7} /></span>
    <span className="category-card-title">{category.name}<ArrowRight size={15} /></span>
    <span className="category-description">{category.detail}</span>
  </a>;
}

function ServiceCard({ service }) {
  const [saved, setSaved] = useState(false);
  return <article className="service-card">
    <a className="service-preview" href="#service-details" aria-label={service.title}>
      <ImageIcon size={28} strokeWidth={1.8} />
    </a>
    <div className="seller-line">
      <span className="seller-name"><UserRound size={13} />{service.seller}</span>
      <span className="seller-level">{service.level}</span>
      <button className={saved ? 'save-button is-saved' : 'save-button'} aria-label={saved ? 'Remove from saved services' : 'Save service'} onClick={() => setSaved(!saved)}><Heart size={16} fill={saved ? 'currentColor' : 'none'} /></button>
    </div>
    <a className="service-title" href="#service-details">{service.title}</a>
    <div className="service-rating"><span className="star">★</span><strong>{service.rating}</strong><span>({service.reviews})</span></div>
    <p className="service-price">From {service.price}</p>
  </article>;
}

function ExploreSidebar({ onChoose }) {
  return <aside className="explore-sidebar">
    <section className="sidebar-group">
      <h3>Keep exploring</h3>
      <p>Browse popular searches.</p>
      <div className="sidebar-links">{popularSearches.map((item) => <button key={item} onClick={() => onChoose(item)}>{item}<ChevronRight size={15} /></button>)}</div>
    </section>
    <div className="sidebar-divider" />
    <section className="sidebar-group">
      <h3>Deep dive</h3>
      <p>Browse related specialties.</p>
      <div className="sidebar-links">{specialties.map((item) => <button key={item} onClick={() => onChoose(item)}>{item}<ChevronRight size={15} /></button>)}</div>
    </section>
  </aside>;
}

function Footer() {
  return <footer className="site-footer">
    <div className="footer-columns">{footerColumns.map((column) => <section className="footer-column" key={column.title}>
      <h3>{column.title}</h3>
      {column.links.map((link) => <a href="#top" key={link}>{link}</a>)}
    </section>)}</div>
    <div className="footer-bottom">
      <div className="footer-brand"><Brand /><span>© PHYVERR 2026</span></div>
      <nav className="social-links" aria-label="Social and preferences">
        <a href="#instagram">Instagram</a><a href="#linkedin">LinkedIn</a><a href="#youtube">YouTube</a><a href="#language">English</a><a href="#currency">USD</a><a href="#accessibility">Accessibility</a>
      </nav>
    </div>
  </footer>;
}

function MarketplaceApp() {
  const [query, setQuery] = useState('');
  const [eventQuery, setEventQuery] = useState('');
  const filteredServices = useMemo(() => {
    const term = (eventQuery || query).trim().toLowerCase();
    if (!term) return services;
    return services.filter((service) => [service.title, service.seller].some((value) => value.toLowerCase().includes(term)));
  }, [query, eventQuery]);

  useEffect(() => {
    const handler = (event) => { setEventQuery(event.detail || ''); setQuery(''); };
    window.addEventListener('phyverr-search', handler);
    return () => window.removeEventListener('phyverr-search', handler);
  }, []);

  function chooseSearch(value) {
    setQuery(value);
    setEventQuery(value);
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  }

  return <div className="marketplace-page">
    <MarketplaceNav />
    <main>
      <section className="welcome-section">
        <div className="eyebrow">THE FREELANCE MARKETPLACE</div>
        <h1>Welcome to PHYVERR</h1>
        <p>Find the right freelance talent for whatever you’re working on.</p>
        <a className="browse-link" href="#categories">Browse categories <ArrowRight size={16} /></a>
      </section>

      <section className="recommended-section" id="categories">
        <div className="section-heading">
          <div><h2>Recommended for you</h2><p>Explore popular categories to get your next project moving.</p></div>
          <a href="#services">View all categories <ArrowRight size={16} /></a>
        </div>
        <div className="category-grid">{categories.map((category) => <CategoryCard category={category} key={category.name} />)}</div>
      </section>

      <section className="explore-section" id="services">
        <ExploreSidebar onChoose={chooseSearch} />
        <div className="services-content">
          <div className="section-heading services-heading">
            <div><h2>Discover freelance services</h2><p>Browse popular services and compare ratings and starting prices.</p></div>
            <a href="#all-services">View all services <ArrowRight size={16} /></a>
          </div>
          {filteredServices.length ? <div className="service-grid">{filteredServices.map((service) => <ServiceCard service={service} key={service.title} />)}</div> : <div className="empty-results">No sample services match “{eventQuery || query}”. Try another search.</div>}
        </div>
      </section>
    </main>
    <Footer />
  </div>;
}

export default function App() {
  const pathname = usePathname();
  return <AuthProvider>
    {pathname === '/signin' ? <SignInPage /> : pathname === '/register' ? <RegisterPage /> : <MarketplaceApp />}
  </AuthProvider>;
}
