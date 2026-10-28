import { Heart, MapPin, Star } from "lucide-react";
import { useState } from "react";
import type { Service } from "../types/service";

interface ServiceCardProps {
  service: Service;
  onOpen: (service: Service) => void;
}

export function ServiceCard({ service, onOpen }: ServiceCardProps) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="service-card">
      <button className="service-image-button" onClick={() => onOpen(service)} aria-label={`View ${service.title}`}>
        {service.image ? <img className="service-image" src={service.image} alt="" loading="lazy" /> : <span className="service-image-placeholder" aria-hidden="true"><MapPin size={30} /></span>}
        <span className="image-badge">{service.mode === "online" ? "Online service" : "Local service"}</span>
      </button>
      <button className={`save-button ${saved ? "is-saved" : ""}`} aria-label={saved ? "Remove from saved services" : "Save service"} aria-pressed={saved} onClick={() => setSaved(!saved)}>
        <Heart size={17} fill={saved ? "currentColor" : "none"} />
      </button>
      <div className="service-card-body">
        <div className="provider-line">
          {service.avatar ? <img src={service.avatar} alt="" className="provider-avatar" loading="lazy" /> : <span className="provider-avatar provider-avatar-fallback">{service.provider.slice(0, 1).toUpperCase()}</span>}
          <span>{service.provider}</span>
          {service.rating != null && <span className="rating"><Star size={13} fill="currentColor" /> {service.rating.toFixed(1)} <span className="review-count">({service.reviews})</span></span>}
        </div>
        <button className="service-title" onClick={() => onOpen(service)}>{service.title}</button>
        <div className="service-location"><MapPin size={13} /><span>{service.location}</span></div>
        <div className="service-card-footer"><span className="from-label">{service.pricingType === "VARIABLE" ? "Pricing" : "Starting at"}</span><strong>{service.price == null ? "Quote" : `₹${service.price.toLocaleString("en-IN")}`}</strong></div>
      </div>
    </article>
  );
}
