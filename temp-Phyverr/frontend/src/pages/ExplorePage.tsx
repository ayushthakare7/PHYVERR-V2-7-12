import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness,
  Check, ChevronDown, Compass, HeartHandshake, Home, Laptop, MapPin, Menu, Palette,
  Search, ShieldCheck, Sparkles, Wrench, X, Zap, LoaderCircle, LocateFixed
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { Brand } from "../components/Brand";
import { ServiceCard } from "../components/ServiceCard";
import { ServiceDetailModal, type BookingFormValues } from "../components/ServiceDetailModal";
import { fetchCategories, fetchServices } from "../api/marketplace";
import { createBookingRequest } from "../api/bookings";
import { API_BASE_URL, getApiErrorMessage } from "../lib/api";
import { categoryColors } from "../data/services";
import type { MarketplaceCategory, Service, ServiceMode } from "../types/service";

const fallbackIcon = Compass;
const iconForCategory = (name: string) => {
  const value = name.toLowerCase();
  if (/home|repair|plumb|electric|clean|paint|carpent|appliance|maintain/.test(value)) return Wrench;
  if (/design|creative|art|photo|video|write|music/.test(value)) return Palette;
  if (/learn|teach|tutor|education|course|coach/.test(value)) return BookOpen;
  if (/tech|digital|web|software|computer|market|seo/.test(value)) return Laptop;
  if (/beauty|wellness|salon|fitness|health/.test(value)) return Sparkles;
  if (/event|wedding|cater|party|business/.test(value)) return BriefcaseBusiness;
  return fallbackIcon;
};

const categoryNotes = (category: MarketplaceCategory) =>
  category.description || (category.serviceType === "REMOTE" ? "Services you can book online" : "Skilled help in your area");

export default function ExplorePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, signOut } = useAuth();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [mode, setMode] = useState<ServiceMode>("all");
  const [activeCategory, setActiveCategory] = useState<MarketplaceCategory | null>(null);
  const [activeSubcategoryId, setActiveSubcategoryId] = useState("");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [locationLabel, setLocationLabel] = useState(() => {
    try { return localStorage.getItem("phyverr.locationLabel") || "Add your location"; } catch { return "Add your location"; }
  });
  const [locationDraft, setLocationDraft] = useState(() => {
    try { return localStorage.getItem("phyverr.locationLabel") || ""; } catch { return ""; }
  });
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(() => {
    try {
      const stored = localStorage.getItem("phyverr.locationCoordinates");
      return stored ? JSON.parse(stored) as { latitude: number; longitude: number } : null;
    } catch { return null; }
  });
  const [locationEditing, setLocationEditing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    try {
      if (coordinates) localStorage.setItem("phyverr.locationCoordinates", JSON.stringify(coordinates));
      else localStorage.removeItem("phyverr.locationCoordinates");
      if (locationLabel !== "Add your location") localStorage.setItem("phyverr.locationLabel", locationLabel);
      else localStorage.removeItem("phyverr.locationLabel");
    } catch {
      // Browsing still works if storage is unavailable.
    }
  }, [coordinates, locationLabel]);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(handle);
  }, [query]);

  const categoryQuery = useQuery({
    queryKey: ["marketplace-categories"],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000,
  });

  const servicesQuery = useQuery({
    queryKey: ["marketplace-services", debouncedQuery, activeCategory?.id, activeSubcategoryId, mode, coordinates?.latitude, coordinates?.longitude],
    queryFn: () => fetchServices({
      search: debouncedQuery,
      categoryId: activeCategory?.id,
      subcategoryId: activeSubcategoryId || undefined,
      serviceType: mode === "online" ? "REMOTE" : mode === "nearby" ? "PHYSICAL" : undefined,
      latitude: coordinates?.latitude,
      longitude: coordinates?.longitude,
    }),
    staleTime: 30 * 1000,
    retry: 1,
  });

  const categories = useMemo(() => {
    const all = categoryQuery.data ?? [];
    if (mode === "online") return all.filter((category) => category.serviceType === "REMOTE");
    if (mode === "nearby") return all.filter((category) => category.serviceType === "PHYSICAL");
    return all;
  }, [categoryQuery.data, mode]);

  const filteredServices = servicesQuery.data ?? [];

  const scrollToServices = () => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });

  const chooseCategory = (category: MarketplaceCategory) => {
    setActiveCategory((current) => current?.id === category.id ? null : category);
    setActiveSubcategoryId("");
    setNotice("");
    scrollToServices();
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setNotice("Your browser does not support location. You can continue browsing online services.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setLocationLabel(locationDraft.trim() || "Current location");
        setLocationEditing(false);
        setLocating(false);
        setNotice("Location enabled. Physical services will only appear when they cover your area.");
      },
      () => {
        setLocating(false);
        setNotice("Location permission was not granted. You can still browse online services.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const saveLocationLabel = () => {
    const nextLabel = locationDraft.trim();
    if (!nextLabel) {
      setNotice("Enter a city or area name to show it in the navigation bar.");
      return;
    }
    setLocationLabel(nextLabel);
    setLocationEditing(false);
    setNotice(coordinates
      ? `Your location is set to ${nextLabel}. Nearby physical services will use your shared coordinates.`
      : `${nextLabel} is saved as your display area. Share your current location to filter nearby physical services.`);
  };

  const clearLocation = () => {
    setCoordinates(null);
    setLocationLabel("Add your location");
    setLocationDraft("");
    setLocationEditing(false);
  };

  const handleBook = async (service: Service, booking?: BookingFormValues): Promise<string | null> => {
    if (!isAuthenticated) {
      navigate("/sign-in", { state: { returnTo: "/" } });
      return null;
    }
    if (!booking) return null;

    try {
      const order = await createBookingRequest(service.id, booking);
      setSelectedService(null);
      setNotice(`Booking request ${order.orderNumber} was sent successfully. It is awaiting provider approval; payment has not been taken.`);
      document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
      return null;
    } catch (requestError) {
      return getApiErrorMessage(requestError);
    }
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
              <MapPin size={16} /><span>{locationLabel}</span><ChevronDown size={14} />
            </button>
            {isAuthenticated ? <button className="button button-dark sign-in-button" onClick={async () => { await signOut(); setNotice("You have signed out."); }}>{user?.username || "Account"} · Sign out</button> : <button className="button button-dark sign-in-button" onClick={() => navigate("/sign-in")}>Sign in <ArrowUpRight size={15} /></button>}
            <button className="mobile-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}>{mobileMenuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {locationEditing && (
          <div className="location-popover">
            <strong>Find services around you</strong>
            <p>We use your location only to check which physical service providers cover your area.</p>
            <label htmlFor="location-area-name">Your area or city</label>
            <div className="location-input-row">
              <MapPin size={16} />
              <input id="location-area-name" value={locationDraft} onChange={(event) => setLocationDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); saveLocationLabel(); } }} placeholder="e.g. Durg, Chhattisgarh" maxLength={80} />
              <button type="button" onClick={saveLocationLabel} aria-label="Save area name"><Check size={15} /></button>
            </div>
            <button type="button" className="button button-dark button-wide" onClick={useMyLocation} disabled={locating}>
              {locating ? <LoaderCircle size={16} className="spin-icon" /> : <LocateFixed size={16} />}
              {locating ? "Finding your area…" : "Use my current location"}
            </button>
            {(coordinates || locationLabel !== "Add your location") && <button className="location-reset" onClick={clearLocation}>Remove saved location</button>}
            <small>{coordinates ? "Your shared coordinates are saved on this device and used to filter physical services. The area name is what appears in the navbar." : "You can save an area name now, then share your current location to enable nearby physical-service filtering."}</small>
          </div>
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
              <div className="popular-searches"><span>Try:</span><button onClick={() => { setQuery("design"); scrollToServices(); }}>Logo design</button><i>·</i><button onClick={() => { setQuery("repair"); scrollToServices(); }}>Home repairs</button><i>·</i><button onClick={() => { setQuery("teaching"); scrollToServices(); }}>Tutoring</button></div>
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
            <button className="text-link desktop-only" onClick={() => { setActiveCategory(null); setActiveSubcategoryId(""); scrollToServices(); }}>Explore all services <ArrowRight size={16} /></button>
          </div>
          {categoryQuery.isLoading ? <div className="category-loading"><LoaderCircle className="spin-icon" size={20} /> Loading service categories…</div> : categoryQuery.isError ? <div className="inline-error" role="alert">{getApiErrorMessage(categoryQuery.error)} <button onClick={() => categoryQuery.refetch()}>Try again</button></div> : (
            <div className="category-grid">
              {categories.map((category, index) => {
                const Icon = iconForCategory(category.name);
                return <button key={category.id} className={`category-tile ${categoryColors[index % categoryColors.length]} ${activeCategory?.id === category.id ? "category-selected" : ""}`} onClick={() => chooseCategory(category)} aria-pressed={activeCategory?.id === category.id}>
                  <span className="category-icon"><Icon size={22} strokeWidth={1.7} /></span>
                  <span className="category-text"><strong>{category.name}</strong><small>{categoryNotes(category)}</small></span>
                  <ArrowUpRight className="category-arrow" size={17} />
                </button>;
              })}
              {!categories.length && <p className="category-empty">Categories will appear here when they exist in your connected database.</p>}
            </div>
          )}
          {activeCategory && activeCategory.subcategories.filter((item) => item.isActive).length > 0 && (
            <div className="subcategory-row" aria-label="Subcategories">
              <span>Explore {activeCategory.name}:</span>
              <button className={!activeSubcategoryId ? "subcategory-pill active" : "subcategory-pill"} onClick={() => setActiveSubcategoryId("")}>All</button>
              {activeCategory.subcategories.filter((item) => item.isActive).map((subcategory) => <button key={subcategory.id} className={activeSubcategoryId === subcategory.id ? "subcategory-pill active" : "subcategory-pill"} onClick={() => setActiveSubcategoryId(subcategory.id)}>{subcategory.name}</button>)}
            </div>
          )}
        </section>

        <section className="services-section" id="services">
          <div className="section-wrap">
            <div className="section-heading services-heading">
              <div><span className="eyebrow">PEOPLE WHO GET IT DONE</span><h2>{activeCategory ? activeCategory.name : mode === "nearby" ? "Services near you" : mode === "online" ? "Online services" : "Explore services"}</h2><p>Real listings from PHYVERR. Choose what feels right for you.</p></div>
              <div className="services-heading-right"><button className="text-link desktop-only" onClick={() => { setActiveCategory(null); setActiveSubcategoryId(""); setMode("all"); setQuery(""); }}>See everything <ArrowRight size={16} /></button></div>
            </div>
            <div className="filter-row" role="group" aria-label="Filter service type">
              <button className={mode === "all" ? "filter-pill selected" : "filter-pill"} onClick={() => { setMode("all"); setActiveCategory(null); setActiveSubcategoryId(""); }}><Compass size={15} /> All services</button>
              <button className={mode === "nearby" ? "filter-pill selected" : "filter-pill"} onClick={() => { setMode("nearby"); if (activeCategory?.serviceType !== "PHYSICAL") { setActiveCategory(null); setActiveSubcategoryId(""); } if (!coordinates) { setLocationEditing(true); setNotice("Enable your location to see physical services that cover your area."); } }}><MapPin size={15} /> Near me</button>
              <button className={mode === "online" ? "filter-pill selected" : "filter-pill"} onClick={() => { setMode("online"); if (activeCategory?.serviceType !== "REMOTE") { setActiveCategory(null); setActiveSubcategoryId(""); } }}><Laptop size={15} /> Online services</button>
              {(query || activeCategory || activeSubcategoryId || mode !== "all") && <button className="clear-filters" onClick={() => { setQuery(""); setActiveCategory(null); setActiveSubcategoryId(""); setMode("all"); }}>Clear filters <X size={14} /></button>}
            </div>
            <div className="catalogue-meta"><span className="catalogue-live-dot" /> <span>{servicesQuery.isSuccess ? `Live API catalogue · ${filteredServices.length} result${filteredServices.length === 1 ? "" : "s"}` : "Loading live catalogue"}</span>{import.meta.env.DEV && <code title="Configured frontend API base URL">{API_BASE_URL}</code>}</div>
            {notice && <div className="notice-message" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={15} /></button></div>}
            {servicesQuery.isLoading ? <div className="catalogue-loading"><LoaderCircle size={24} className="spin-icon" /><strong>Finding services for you…</strong><span>Just a moment while we load current listings.</span></div> : servicesQuery.isError ? (
              <div className="empty-state"><span><Search size={23} /></span><h3>We couldn't load services</h3><p>{getApiErrorMessage(servicesQuery.error)}</p><button className="button button-dark" onClick={() => servicesQuery.refetch()}>Try again</button></div>
            ) : filteredServices.length ? <div className="service-grid">{filteredServices.map((service) => <ServiceCard key={service.id} service={service} onOpen={setSelectedService} />)}</div> : (
              <div className="empty-state"><span><Search size={23} /></span><h3>{mode === "nearby" && !coordinates ? "Add your location to find nearby help" : "No services found just yet"}</h3><p>{mode === "nearby" && !coordinates ? "We only show physical services when we can confirm the provider covers your area. Your location is optional." : "Try a different search or category. New service listings will appear here when providers publish them and they are approved."}</p>{mode === "nearby" && !coordinates ? <button className="button button-dark" onClick={() => setLocationEditing(true)}><LocateFixed size={15} /> Use my location</button> : <button className="button button-dark" onClick={() => { setQuery(""); setActiveCategory(null); setActiveSubcategoryId(""); setMode("all"); }}>Show all services</button>}</div>
            )}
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
          <div className="provider-banner-copy"><span className="eyebrow">YOUR WORK. YOUR WAY.</span><h2>Good at what you do?<br /><em>Let more people know.</em></h2><p>Turn your skills into opportunities. Set up your profile, share your services, and connect with people who need what you do.</p><div className="provider-benefits"><span><Check size={15} /> Set up at your pace</span><span><Check size={15} /> Choose the work you take</span><span><Check size={15} /> Manage bookings in one place</span></div><button className="button button-dark" onClick={() => navigate(isAuthenticated ? "/provider/onboarding" : "/sign-in", { state: { returnTo: "/provider/onboarding" } })}>Become a service provider <ArrowRight size={16} /></button><small className="provider-note">Start simple. Build as you go.</small></div>
        </section>

        <section className="trust-strip"><div className="trust-strip-inner"><div><ShieldCheck size={22} /><span><strong>Clarity at every step</strong><small>Know what you’re booking</small></span></div><div><HeartHandshake size={22} /><span><strong>People come first</strong><small>Respect for every kind of work</small></span></div><div><BadgeCheck size={22} /><span><strong>Trust takes care</strong><small>Profiles and details that matter</small></span></div></div></section>
      </main>

      <footer className="site-footer">
        <div className="footer-main"><div className="footer-brand-column"><Brand /><p>Good work, made easier to find.<br />A place for skills, services, and people.</p><div className="footer-social-note"><span className="social-dot" /><span>Built for everyday life in India</span></div></div><div className="footer-links-column"><strong>Explore</strong><a href="#categories">Categories</a><a href="#services">Find a service</a><a href="#how-it-works">How it works</a></div><div className="footer-links-column"><strong>For providers</strong><a href="#become-provider">Join PHYVERR</a><a href="#become-provider">Manage your services</a><a href="#become-provider">Provider help</a></div><div className="footer-newsletter"><span className="eyebrow">A LITTLE GOOD NEWS</span><h3>Good things are<br />worth sharing.</h3><p>We’re building a better way to find and offer services.</p><a href="#explore" className="text-link">See what’s possible <ArrowRight size={15} /></a></div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} PHYVERR. All rights reserved.</span><div><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#help">Help</a></div><span>Made with care <span className="gold-heart">♥</span></span></div>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation"><a className="mobile-nav-active" href="#explore"><Home size={19} /><span>Explore</span></a><a href="#categories"><Compass size={19} /><span>Categories</span></a><a href="#services"><Search size={19} /><span>Search</span></a><button onClick={() => navigate("/sign-in")}><HeartHandshake size={19} /><span>Account</span></button></nav>
      <ServiceDetailModal service={selectedService} isAuthenticated={isAuthenticated} onClose={() => setSelectedService(null)} onBook={handleBook} />
    </div>
  );
}
