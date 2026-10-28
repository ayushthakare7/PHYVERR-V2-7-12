import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock3, LoaderCircle, MapPin, ShieldCheck, Star, X } from "lucide-react";
import type { Service } from "../types/service";

export interface BookingFormValues {
  packageId: string;
  scheduledAt?: string;
  clientNotes?: string;
}

interface ServiceDetailModalProps {
  service: Service | null;
  isAuthenticated: boolean;
  onClose: () => void;
  onBook: (service: Service, booking?: BookingFormValues) => Promise<string | null>;
}

export function ServiceDetailModal({ service, isAuthenticated, onClose, onBook }: ServiceDetailModalProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [packageId, setPackageId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    setBookingOpen(false);
    setPackageId(service?.packages[0]?.id || "");
    setScheduledAt("");
    setClientNotes("");
    setSubmitting(false);
    setBookingError("");
  }, [service?.id]);

  if (!service) return null;

  const submitBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!packageId) {
      setBookingError("This service has no active packages available to book yet.");
      return;
    }
    setSubmitting(true);
    setBookingError("");
    try {
      const result = await onBook(service, {
        packageId,
        ...(scheduledAt ? { scheduledAt: new Date(scheduledAt).toISOString() } : {}),
        ...(clientNotes.trim() ? { clientNotes: clientNotes.trim() } : {}),
      });
      if (result) setBookingError(result);
    } catch {
      setBookingError("We couldn't create this booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !submitting) onClose();
    }}>
      <section className="service-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close service details" disabled={submitting}><X size={20} /></button>
        {service.image ? <img className="modal-hero-image" src={service.image} alt="" /> : <div className="modal-image-placeholder"><MapPin size={28} /></div>}
        <div className="modal-content">
          {bookingOpen && <button type="button" className="text-link" onClick={() => { setBookingOpen(false); setBookingError(""); }}><ArrowLeft size={15} /> Back to service details</button>}
          <span className="eyebrow">{service.category}{service.subcategory ? ` · ${service.subcategory}` : ""}</span>
          <h2 id="service-modal-title">{bookingOpen ? "Request this service" : service.title}</h2>
          {!bookingOpen ? <>
            <div className="modal-provider">
              {service.avatar ? <img src={service.avatar} alt="" className="provider-avatar large" /> : <span className="provider-avatar large provider-avatar-fallback">{service.provider.slice(0, 1).toUpperCase()}</span>}
              <div><strong>{service.provider}</strong>{service.rating != null && <span className="rating"><Star size={13} fill="currentColor" /> {service.rating.toFixed(1)} · {service.reviews} reviews</span>}{service.providerTitle && <span>{service.providerTitle}</span>}</div>
            </div>
            <p className="modal-description">{service.description}</p>
            {service.providerBio && <p className="modal-description">{service.providerBio}</p>}
            <div className="modal-facts">
              <span><MapPin size={16} /> {service.location}</span>
              <span><Clock3 size={16} /> {service.serviceType === "REMOTE" ? "Delivered online" : "Arranged with your provider"}</span>
              <span><ShieldCheck size={16} /> Booking details shown before confirmation</span>
            </div>
            {service.packages.length > 0 && <div className="modal-packages"><h3>Available packages</h3>{service.packages.map((pkg) => <div className="modal-package" key={pkg.id}><div><strong>{pkg.name}</strong><small>{pkg.description || (pkg.deliveryTime ? `Delivery in ${pkg.deliveryTime} ${(pkg.deliveryTimeUnit || "days").toLowerCase()}` : pkg.type)}</small></div><strong>₹{pkg.price.toLocaleString("en-IN")}</strong></div>)}</div>}
            <div className="modal-price"><div><span>{service.price == null ? "Pricing" : "Starting at"}</span><strong>{service.price == null ? "Request a quote" : `₹${service.price.toLocaleString("en-IN")}`}</strong></div><small>{service.pricingType === "VARIABLE" ? "The provider will confirm the price for your requirements." : "Review package and booking details before confirming."}</small></div>
            <button className="button button-primary button-wide" disabled={!service.packages.length} onClick={() => {
              if (!isAuthenticated) { void onBook(service); return; }
              setBookingOpen(true);
              setBookingError("");
            }}>{!service.packages.length ? "No bookable package yet" : "Continue to book"} <ArrowUpRight size={17} /></button>
            <p className="modal-trust"><CheckCircle2 size={14} /> Your booking request is sent to the provider for approval.</p>
          </> : <>
            <p className="modal-description">Choose a package and share any details that will help the provider prepare. This creates a booking request; it does not charge you yet.</p>
            {bookingError && <div className="auth-alert auth-alert-error" role="alert">{bookingError}</div>}
            <form className="auth-form" onSubmit={submitBooking}>
              <label htmlFor="booking-package">Choose a package</label>
              <select id="booking-package" value={packageId} onChange={(event) => setPackageId(event.target.value)} required>
                <option value="" disabled>Select a package</option>
                {service.packages.map((pkg) => <option value={pkg.id} key={pkg.id}>{pkg.name} — ₹{pkg.price.toLocaleString("en-IN")}</option>)}
              </select>
              <label htmlFor="booking-time">Preferred date and time (if agreed or required)</label>
              <input id="booking-time" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} />
              <label htmlFor="booking-notes">What should the provider know? (optional)</label>
              <textarea id="booking-notes" rows={3} maxLength={2000} value={clientNotes} onChange={(event) => setClientNotes(event.target.value)} placeholder="Describe your requirements, preferences, or questions." />
              {service.serviceType === "PHYSICAL" && <small className="auth-field-help">Physical bookings require a saved client profile and location within the provider's service radius.</small>}
              <button className="button button-primary button-wide" type="submit" disabled={submitting || !packageId}>
                {submitting ? <LoaderCircle size={16} className="spin-icon" /> : <CheckCircle2 size={16} />}
                {submitting ? "Sending request…" : "Send booking request"}
              </button>
            </form>
          </>}
        </div>
      </section>
    </div>
  );
}
