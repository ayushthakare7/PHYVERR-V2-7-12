import { ArrowUpRight, CheckCircle2, Clock3, MapPin, ShieldCheck, Star, X } from "lucide-react";
import type { Service } from "../types/service";

interface ServiceDetailModalProps {
  service: Service | null;
  onClose: () => void;
  onBook: (service: Service) => void;
}

export function ServiceDetailModal({ service, onClose, onBook }: ServiceDetailModalProps) {
  if (!service) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="service-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close service details"><X size={20} /></button>
        {service.image ? <img className="modal-hero-image" src={service.image} alt="" /> : <div className="modal-image-placeholder"><MapPin size={28} /></div>}
        <div className="modal-content">
          <span className="eyebrow">{service.category}{service.subcategory ? ` · ${service.subcategory}` : ""}</span>
          <h2 id="service-modal-title">{service.title}</h2>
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
          <button className="button button-primary button-wide" onClick={() => onBook(service)}>Continue to book <ArrowUpRight size={17} /></button>
          <p className="modal-trust"><CheckCircle2 size={14} /> You can review details before confirming.</p>
        </div>
      </section>
    </div>
  );
}
