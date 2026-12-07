import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock3, Home, LoaderCircle, LocateFixed, MapPin, ShieldCheck, Star, UserRound, X } from "lucide-react";
import type { Service } from "../types/service";
import { createClientProfile, fetchClientLocation, fetchClientProfile, saveClientLocation } from "../api/clientProfile";
import { getApiErrorMessage } from "../lib/api";
import { getCurrentLocationDetails, persistCurrentCoordinates } from "../lib/currentLocation";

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

type SetupStep = "profile" | "location";

const getHttpError = (error: unknown) => {
  if (!error || typeof error !== "object" || !("response" in error)) return { status: 0, message: "" };
  const response = (error as { response?: { status?: number; data?: { message?: string } } }).response;
  return { status: response?.status ?? 0, message: response?.data?.message ?? "" };
};

export function ServiceDetailModal({ service, isAuthenticated, onClose, onBook }: ServiceDetailModalProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [setupStep, setSetupStep] = useState<SetupStep | null>(null);
  const [packageId, setPackageId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY">("PREFER_NOT_TO_SAY");
  const [locationName, setLocationName] = useState("Home");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [detectedCoordinates, setDetectedCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkingSetup, setCheckingSetup] = useState(false);
  const [setupBusy, setSetupBusy] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    setBookingOpen(false);
    setSetupStep(null);
    setPackageId(service?.packages[0]?.id || "");
    setScheduledAt("");
    setClientNotes("");
    setSubmitting(false);
    setCheckingSetup(false);
    setSetupBusy(false);
    setBookingError("");
  }, [service?.id]);

  if (!service) return null;

  const prepareBooking = async () => {
    if (!isAuthenticated) {
      await onBook(service);
      return;
    }

    setCheckingSetup(true);
    setBookingError("");
    try {
      await fetchClientProfile();
      if (service.serviceType === "PHYSICAL") await fetchClientLocation();
      setBookingOpen(true);
      setSetupStep(null);
    } catch (error) {
      const { status, message } = getHttpError(error);
      if (status === 404 && /profile/i.test(message)) {
        setSetupStep("profile");
      } else if (status === 404 && /location/i.test(message)) {
        setSetupStep("location");
      } else {
        setBookingError(getApiErrorMessage(error));
      }
    } finally {
      setCheckingSetup(false);
    }
  };

  const detectBookingLocation = async () => {
    setDetectingLocation(true);
    setBookingError("");
    try {
      const detected = await getCurrentLocationDetails();
      setDetectedCoordinates({ latitude: detected.latitude, longitude: detected.longitude });
      persistCurrentCoordinates(detected.latitude, detected.longitude);
      setAddressLine1(detected.addressLine1 || detected.label);
      setAddressLine2(detected.addressLine2);
      setCity(detected.city);
      setState(detected.state);
      setPostalCode(detected.postalCode);
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : "Unable to detect your GPS location.");
    } finally {
      setDetectingLocation(false);
    }
  };

  const submitClientSetup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSetupBusy(true);
    setBookingError("");
    try {
      if (setupStep === "profile") {
        await createClientProfile({
          firstName: firstName.trim(),
          ...(lastName.trim() ? { lastName: lastName.trim() } : {}),
          gender,
        });
        if (service.serviceType === "PHYSICAL") {
          setSetupStep("location");
        } else {
          setSetupStep(null);
          setBookingOpen(true);
        }
      } else {
        await saveClientLocation({
          locationName: locationName.trim() || "Home",
          addressLine1: addressLine1.trim(),
          ...(addressLine2.trim() ? { addressLine2: addressLine2.trim() } : {}),
          city: city.trim(),
          state: state.trim(),
          ...(postalCode.trim() ? { postalCode: postalCode.trim() } : {}),
          country: "India",
        });
        setSetupStep(null);
        setBookingOpen(true);
      }
    } catch (error) {
      setBookingError(getApiErrorMessage(error));
    } finally {
      setSetupBusy(false);
    }
  };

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

  const goBackToDetails = () => {
    setSetupStep(null);
    setBookingOpen(false);
    setBookingError("");
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !submitting && !setupBusy && !checkingSetup) onClose();
    }}>
      <section className="service-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close service details" disabled={submitting || setupBusy || checkingSetup}><X size={20} /></button>
        {service.image ? <img className="modal-hero-image" src={service.image} alt="" /> : <div className="modal-image-placeholder"><MapPin size={28} /></div>}
        <div className="modal-content">
          {(bookingOpen || setupStep) && <button type="button" className="text-link" onClick={goBackToDetails}><ArrowLeft size={15} /> Back to service details</button>}
          <span className="eyebrow">{service.category}{service.subcategory ? ` · ${service.subcategory}` : ""}</span>
          <h2 id="service-modal-title">{setupStep === "profile" ? "Set up your client profile" : setupStep === "location" ? "Where should the service happen?" : bookingOpen ? "Request this service" : service.title}</h2>
          {setupStep ? <>
            <p className="modal-description">
              {setupStep === "profile"
                ? "Before you can send a booking request, PHYVERR needs a basic client profile. You only need to do this once."
                : "This is needed for physical bookings so PHYVERR can confirm that the provider serves your area. Add the service address below."}
            </p>
            {bookingError && <div className="auth-alert auth-alert-error" role="alert">{bookingError}</div>}
            <form className="auth-form client-setup-form" onSubmit={submitClientSetup}>
              {setupStep === "profile" ? <>
                <label htmlFor="client-first-name">First name</label>
                <div className="auth-input-wrap"><UserRound size={17} /><input id="client-first-name" autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} minLength={1} maxLength={80} required placeholder="Your first name" /></div>
                <label htmlFor="client-last-name">Last name (optional)</label>
                <div className="auth-input-wrap"><UserRound size={17} /><input id="client-last-name" autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} maxLength={80} placeholder="Your last name" /></div>
                <label htmlFor="client-gender">Gender (optional)</label>
                <select id="client-gender" value={gender} onChange={(event) => setGender(event.target.value as typeof gender)}>
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </> : <>
                <button type="button" className="button button-dark button-wide" onClick={() => void detectBookingLocation()} disabled={detectingLocation}>
                  {detectingLocation ? <LoaderCircle size={16} className="spin-icon" /> : <LocateFixed size={16} />}
                  {detectingLocation ? "Detecting your GPS pin…" : "Use my exact current location"}
                </button>
                {detectedCoordinates && <div className="detected-location-card"><MapPin size={17} /><span><strong>GPS pin captured</strong><small>{detectedCoordinates.latitude.toFixed(6)}, {detectedCoordinates.longitude.toFixed(6)}</small></span></div>}
                <small className="auth-field-help">Detect your GPS pin first. PHYVERR will fill the address automatically; add or correct the house/building details if needed.</small>
                <label htmlFor="client-location-name">Save this address as</label>
                <div className="auth-input-wrap"><Home size={17} /><input id="client-location-name" value={locationName} onChange={(event) => setLocationName(event.target.value)} maxLength={80} placeholder="Home, Work, etc." /></div>
                <label htmlFor="client-address-line1">House / building, street or area</label>
                <input id="client-address-line1" autoComplete="address-line1" value={addressLine1} onChange={(event) => setAddressLine1(event.target.value)} required maxLength={180} placeholder="Flat, house number, street or locality" />
                <label htmlFor="client-address-line2">Landmark (optional)</label>
                <input id="client-address-line2" autoComplete="address-line2" value={addressLine2} onChange={(event) => setAddressLine2(event.target.value)} maxLength={180} placeholder="Nearby landmark" />
                <label htmlFor="client-city">City</label>
                <input id="client-city" autoComplete="address-level2" value={city} onChange={(event) => setCity(event.target.value)} required maxLength={100} placeholder="City" />
                <label htmlFor="client-state">State</label>
                <input id="client-state" autoComplete="address-level1" value={state} onChange={(event) => setState(event.target.value)} required maxLength={100} placeholder="State" />
                <label htmlFor="client-postal-code">PIN code (optional)</label>
                <input id="client-postal-code" autoComplete="postal-code" inputMode="numeric" value={postalCode} onChange={(event) => setPostalCode(event.target.value.replace(/\D/g, "").slice(0, 6))} maxLength={6} placeholder="6-digit PIN code" />
                <small className="auth-field-help">Your exact GPS pin is retained by this frontend for discovery. The current backend saves the resolved address and geocodes it again for the booking location.</small>
              </>}
              <button className="button button-primary button-wide auth-submit" type="submit" disabled={setupBusy}>
                {setupBusy ? <LoaderCircle size={16} className="spin-icon" /> : <CheckCircle2 size={16} />}
                {setupBusy ? "Saving details…" : setupStep === "profile" ? "Save profile & continue" : "Save address & continue"}
              </button>
            </form>
          </> : !bookingOpen ? <>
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
            {bookingError && <div className="auth-alert auth-alert-error" role="alert">{bookingError}</div>}
            <button className="button button-primary button-wide" disabled={!service.packages.length || checkingSetup} onClick={() => void prepareBooking()}>
              {checkingSetup ? <LoaderCircle size={16} className="spin-icon" /> : null}
              {checkingSetup ? "Checking your booking details…" : !service.packages.length ? "No bookable package yet" : "Continue to book"} <ArrowUpRight size={17} />
            </button>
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
              {service.serviceType === "PHYSICAL" && <small className="auth-field-help">Your saved address will be checked against the provider’s service radius before the request is accepted.</small>}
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
