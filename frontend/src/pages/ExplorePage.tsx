import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness,
  Check, ChevronDown, Compass, HeartHandshake, Home, Laptop, MapPin, Menu, Palette,
  Search, ShieldCheck, Sparkles, Wrench, X, Zap
} from "lucide-react";
import { useMemo, useState } from "react";
import { Brand } from "../components/Brand";
import { ServiceCard } from "./components/ServiceCard";
import { ServiceDetailModal } from "./components/ServiceDetailModal";
import { categories, services } from "../data/services";
import type { Service, ServiceMode } from "../types/service";

const categoryIcons = {
  "Home services": Wrench,
  "Design & creative": Palette,
  Learning: BookOpen,
  "Tech & digital": Laptop,
  "Beauty & wellness": Sparkles,
  "Events & more": BriefcaseBusiness,
};

const categoryNotes: Record<string, string> = {
  "Home services": "Helpful hands for everyday jobs",
  "Design & creative": "Bring your ideas to life",
  Learning: "Learn something new, your way",
  "Tech & digital": "Smart support for the digital world",
  "Beauty & wellness": "A little care goes a long way",
  "Events & more": "Make the moments matter",
};

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<ServiceMode>("all");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [location, setLocation] = useState("Durg, Chhattisgarh");
  const [locationEditing, setLocationEditing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const filteredServices = useMemo(() => {
    const search = query.trim().toLowerCase();
    return services.filter((service) => {
      const matchesQuery = !search || [service.title, service.category, service.provider].some((value) => value.toLowerCase().includes(search));
      const matchesMode = mode === "all" || service.mode === mode;
      const matchesCategory = !activeCategory || service.category === activeCategory;
      return matchesQuery && matchesMode && matchesCategory;
    });
  }, [query, mode, activeCategory]);

  const scrollToServices = () => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });

  const chooseCategory = (name: string) => {
    setActiveCategory((current) => current === name ? null : name);
    setNotice("");
    scrollToServices();
  };

  return (
    <div className="app-shell">
      <div className="announcement-bar">
        <span className="announcement-sparkle"><Sparkles size={13} /></span>
        Good work deserves to be found. <a href="#become-provider">Share what you do <ArrowUpRight size={12} /></a>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className={`desktop-nav ${mobileMenuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
            <a className="nav-link active" href="#explore" onClick={() => setMobileMenuOpen(false)}>Explore</a>
            <a className="nav-link" href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
            <a className="nav-link" href="#become-provider" onClick={() => setMobileMenuOpen(false)}>For providers</a>
          </nav>
          <div className="header-actions">
            <button className="location-control" onClick={() => setLocationEditing(!locationEditing)} aria-expanded={locationEditing}>
              <MapPin size={16} /><span>{location}</span><ChevronDown size={14} />
            </button>
            <button className="button button-dark sign-in-button" onClick={() => setNotice("Sign-in will connect to your existing PHYVERR authentication API.")}>Sign in <ArrowUpRight size={15} /></button>
            <button className="mobile-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}>{mobileMenuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {locationEditing && (
          <form className="location-popover" onSubmit={(event) => { event.preventDefault(); setLocationEditing(false); setNotice("Location preference updated for this preview. Live nearby results will use your saved location after API integration."); }}>
            <label htmlFor="location-input">Where do you need a service?</label>
            <div className="location-input-row"><MapPin size={17} /><input id="location-input" value={location} onChange={(event) => setLocation(event.target.value)} autoFocus /><button type="submit" aria-label="Save location"><Check size={17} /></button></div>
            <small>Nearby services will depend on your provider's service area.</small>
          </form>
        )}
      </header>

      <main>
        <section className="hero-section" id="explore">
          <div className="hero-background-shape shape-one" />
          <div className="hero-background-shape shape-two" />
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-kicker"><span className="kicker-line" /> GOOD PEOPLE. GREAT WORK.</div>
              <h1>Whatever you need.<br /><span>Someone good</span> is out there.</h1>
              <p className="hero-description">From the little things at home to big ideas online, find skilled people who care about doing a good job.</p>
              <form className="hero-search" onSubmit={(event) => { event.preventDefault(); scrollToServices(); }}>
                <Search size={20} className="search-icon" />
                <input aria-label="Search services" placeholder="What can we help you with?" value={query} onChange={(event) => setQuery(event.target.value)} />
                {query && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => setQuery("")}><X size={16} /></button>}
                <button className="search-submit" type="submit">Find a service <ArrowRight size={16} /></button>
              </form>
              <div className="popular-searches"><span>Try:</span><button onClick={() => { setQuery("design"); scrollToServices(); }}>Logo design</button><i>·</i><button onClick={() => { setQuery("home"); scrollToServices(); }}>Home repairs</button><i>·</i><button onClick={() => { setQuery("learn"); scrollToServices(); }}>Tutoring</button></div>
              <div className="hero-assurance"><span><ShieldCheck size={15} /> Clear prices</span><span><HeartHandshake size={15} /> Real people</span><span><BadgeCheck size={15} /> Work you can trust</span></div>
            </div>
            <div className="hero-visual">
              <div className="hero-photo-main">
                <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1100&q=90" alt="A professional carefully working in a bright home" />
                <div className="photo-gradient" />
                <div className="photo-caption"><span className="caption-overline">GOOD WORK, CLOSE TO HOME</span><strong>Skilled hands.<br />A little peace of mind.</strong></div>
                <div className="floating-location"><span className="location-pin"><MapPin size={16} /></span><div><strong>Good people, nearby</strong><small>Find help around you</small></div><span className="online-dot" /></div>
              </div>
              <div className="hero-floating-note"><span className="note-icon"><Sparkles size={17} /></span><div><strong>Made for real life</strong><small>Local and online services</small></div></div>
              <div className="hero-stamp"><span>YOUR NEXT</span><strong>great find</strong><ArrowDownRight size={21} /></div>
              <div className="hero-orbit" />
            </div>
          </div>
          <div className="hero-bottom-line"><span>FIND YOUR PERSON FOR THE JOB</span><span>LOCAL WHEN IT MATTERS. ONLINE WHEN IT WORKS.</span></div>
        </section>

        <section className="category-section section-wrap" id="categories">
          <div className="section-heading">
            <div><span className="eyebrow">A GOOD PLACE TO START</span><h2>What do you need done?</h2><p>Choose a category. We’ll help you find the right person.</p></div>
            <button className="text-link desktop-only" onClick={() => { setActiveCategory(null); scrollToServices(); }}>Explore all services <ArrowRight size={16} /></button>
          </div>
          <div className="category-grid">
            {categories.map((category) => {
              const Icon = categoryIcons[category.name as keyof typeof categoryIcons];
              return (
                <button key={category.name} className={`category-tile ${category.color} ${activeCategory === category.name ? "category-selected" : ""}`} onClick={() => chooseCategory(category.name)} aria-pressed={activeCategory === category.name}>
                  <span className="category-icon"><Icon size={22} strokeWidth={1.7} /></span>
                  <span className="category-text"><strong>{category.name}</strong><small>{categoryNotes[category.name]}</small></span>
                  <ArrowUpRight className="category-arrow" size={17} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="services-section" id="services">
          <div className="section-wrap">
            <div className="section-heading services-heading">
              <div><span className="eyebrow">PEOPLE WHO GET IT DONE</span><h2>{activeCategory ? activeCategory : "A few good finds"}</h2><p>Thoughtful work from people who take pride in what they do.</p></div>
              <div className="services-heading-right"><button className="text-link desktop-only" onClick={() => { setActiveCategory(null); setMode("all"); setQuery(""); }}>See everything <ArrowRight size={16} /></button></div>
            </div>
            <div className="filter-row" role="group" aria-label="Filter service type">
              <button className={mode === "all" ? "filter-pill selected" : "filter-pill"} onClick={() => setMode("all")}><Compass size={15} /> All services</button>
              <button className={mode === "nearby" ? "filter-pill selected" : "filter-pill"} onClick={() => setMode("nearby")}><MapPin size={15} /> Near me</button>
              <button className={mode === "online" ? "filter-pill selected" : "filter-pill"} onClick={() => setMode("online")}><Laptop size={15} /> Online services</button>
              {(query || activeCategory) && <button className="clear-filters" onClick={() => { setQuery(""); setActiveCategory(null); setMode("all"); }}>Clear filters <X size={14} /></button>}
            </div>
            {notice && <div className="notice-message" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={15} /></button></div>}
            {filteredServices.length ? (
              <div className="service-grid">
                {filteredServices.map((service) => <ServiceCard key={service.id} service={service} onOpen={setSelectedService} />)}
              </div>
            ) : (
              <div className="empty-state"><span><Search size={23} /></span><h3>No services found just yet</h3><p>Try another search or clear your filters to explore more.</p><button className="button button-dark" onClick={() => { setQuery(""); setActiveCategory(null); setMode("all"); }}>Show all services</button></div>
            )}
            <div className="browse-more-wrap"><button className="button button-outline" onClick={() => { setActiveCategory(null); setMode("all"); setQuery(""); }}>Explore all services <ArrowRight size={16} /></button></div>
          </div>
        </section>

        <section className="how-section section-wrap" id="how-it-works">
          <div className="how-intro"><span className="eyebrow">NO GUESSWORK. JUST GOOD WORK.</span><h2>Finding help should<br />feel <em>this simple.</em></h2><p>We’ve kept the steps clear so you can focus on what matters: getting the job done well.</p><a className="text-link" href="#services">Find your service <ArrowRight size={16} /></a></div>
          <div className="steps-list">
            <div className="step-item"><span className="step-number">01</span><span className="step-icon"><Search size={22} /></span><div><h3>Tell us what you need</h3><p>Browse by category or search in your own words. It’s okay if you’re not sure what it’s called.</p></div></div>
            <div className="step-item"><span className="step-number">02</span><span className="step-icon"><HeartHandshake size={22} /></span><div><h3>Find your person</h3><p>Compare services, see starting prices, and ask questions before you decide.</p></div></div>
            <div className="step-item"><span className="step-number">03</span><span className="step-icon"><Check size={22} /></span><div><h3>Agree, book, and get it done</h3><p>Confirm the details, choose a convenient time, and keep track of your booking.</p></div></div>
          </div>
        </section>

        <section className="provider-banner" id="become-provider">
          <div className="provider-banner-image"><img src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=85" alt="A skilled professional at work" loading="lazy" /><div className="provider-image-tag"><Zap size={15} /> Your skill has value</div></div>
          <div className="provider-banner-copy"><span className="eyebrow">YOUR WORK. YOUR WAY.</span><h2>Good at what you do?<br /><em>Let more people know.</em></h2><p>Turn your skills into opportunities. Set up your profile, share your services, and connect with people who need what you do.</p><div className="provider-benefits"><span><Check size={15} /> Set up at your pace</span><span><Check size={15} /> Choose the work you take</span><span><Check size={15} /> Manage bookings in one place</span></div><button className="button button-dark" onClick={() => setNotice("Provider onboarding will connect to your existing PHYVERR provider profile and KYC APIs.")}>Become a service provider <ArrowRight size={16} /></button><small className="provider-note">Start simple. Build as you go.</small></div>
        </section>

        <section className="trust-strip">
          <div className="trust-strip-inner"><div><ShieldCheck size={22} /><span><strong>Clarity at every step</strong><small>Know what you’re booking</small></span></div><div><HeartHandshake size={22} /><span><strong>People come first</strong><small>Respect for every kind of work</small></span></div><div><BadgeCheck size={22} /><span><strong>Trust takes care</strong><small>Profiles and details that matter</small></span></div></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main"><div className="footer-brand-column"><Brand /><p>Good work, made easier to find.<br />A place for skills, services, and people.</p><div className="footer-social-note"><span className="social-dot" /><span>Built for everyday life in India</span></div></div><div className="footer-links-column"><strong>Explore</strong><a href="#categories">Categories</a><a href="#services">Find a service</a><a href="#how-it-works">How it works</a></div><div className="footer-links-column"><strong>For providers</strong><a href="#become-provider">Join PHYVERR</a><a href="#become-provider">Manage your services</a><a href="#become-provider">Provider help</a></div><div className="footer-newsletter"><span className="eyebrow">A LITTLE GOOD NEWS</span><h3>Good things are<br />worth sharing.</h3><p>We’re building a better way to find and offer services.</p><a href="#explore" className="text-link">See what’s possible <ArrowRight size={15} /></a></div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} PHYVERR. All rights reserved.</span><div><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#help">Help</a></div><span>Made with care <span className="gold-heart">♥</span></span></div>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation"><a className="mobile-nav-active" href="#explore"><Home size={19} /><span>Explore</span></a><a href="#categories"><Compass size={19} /><span>Categories</span></a><a href="#services"><Search size={19} /><span>Search</span></a><button onClick={() => setNotice("Sign-in will connect to your existing PHYVERR authentication API.")}><HeartHandshake size={19} /><span>Account</span></button></nav>
      <ServiceDetailModal service={selectedService} onClose={() => setSelectedService(null)} />
    </div>
  );
}
