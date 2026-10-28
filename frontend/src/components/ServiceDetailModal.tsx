import { ArrowUpRight, CheckCircle2, Clock3, MapPin, ShieldCheck, Star, X } from "lucide-react";
import type { Service } from "../types/service";

interface ServiceDetailModalProps {
  service: Service | null;
  onClose: () => void;
}

export function ServiceDetailModal({ service, onClose }: ServiceDetailModalProps) {
  if (!service) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="service-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close service details"><X size={20} /></button>
        <img className="modal-hero-image" src={service.image} alt="" />
        <div className="modal-content">
          <span className="eyebrow">{service.category}</span>
          <h2 id="service-modal-title">{service.title}</h2>
          <div className="modal-provider">
            <img src={service.avatar} alt="" className="provider-avatar large" />
            <div><strong>{service.provider}</strong><span className="rating"><Star size={13} fill="currentColor" /> {service.rating.toFixed(1)} · {service.reviews} reviews</span></div>
          </div>
          <p className="modal-description">Good work starts with people who care. Connect with this service provider to discuss what you need, agree on the details, and book with confidence.</p>
          <div className="modal-facts">
            <span><MapPin size={16} /> {service.location}</span>
            <span><Clock3 size={16} /> Agree on a convenient time</span>
            <span><ShieldCheck size={16} /> Clear booking details</span>
          </div>
          <div className="modal-price"><div><span>Starting at</span><strong>₹{service.price.toLocaleString("en-IN")}</strong></div><small>Final price may depend on your requirements.</small></div>
          <button className="button button-primary button-wide" onClick={() => window.alert("Booking will be connected to PHYVERR sign-in and booking APIs in the next integration step.")}>
            Continue to book <ArrowUpRight size={17} />
          </button>
          <p className="modal-trust"><CheckCircle2 size={14} /> You can discuss the details before confirming.</p>
        </div>
      </section>
    </div>
  );
}