import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Clock3, Instagram, ShieldCheck } from "lucide-react";
import { appointmentServices as fallbackServices, doctorProfiles as fallbackDoctors, openingHours } from "../clinic-content";
import { formatAppointmentDate, formatAppointmentTime, getDayNameForDate, getTodayInSopore } from "../lib/appointment-utils";

const instagramUrl = "https://www.instagram.com/khurooo_dental_clinic/";
type ApiDoctor = { id: number; name: string; role: string; bio: string; initials: string; visiting: boolean; profilePending: boolean };
type ApiService = { id: number; name: string; active: boolean };
type ApiHour = { weekday: number; dayName: string; opensAt: string | null; closesAt: string | null; closed: boolean };
type ClinicContent = { doctors: ApiDoctor[]; services: ApiService[]; hours: ApiHour[] };
type RequestSummary = { name: string; date: string; day: string; time: string; service: string; doctor: string; reference: string };
type DraftReview = { name: string; phone: string; email: string; notes: string; doctor: string };

function formatHourRange(hour?: ApiHour) {
  if (!hour || hour.closed || !hour.opensAt || !hour.closesAt) return "Closed";
  return `${formatAppointmentTime(hour.opensAt)} – ${formatAppointmentTime(hour.closesAt)}`;
}

function getSlots(hour?: ApiHour) {
  if (!hour || hour.closed || !hour.opensAt || !hour.closesAt) return [];
  const toMinutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  const slots: string[] = [];
  for (let start = toMinutes(hour.opensAt); start + 30 <= toMinutes(hour.closesAt); start += 30) {
    slots.push(`${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`);
  }
  return slots;
}

function normalizeName(value: string) {
  return value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
}

function localClinicContent(): ClinicContent {
  const toTime = (minutes: number | null) => minutes === null ? null : `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return {
    doctors: fallbackDoctors.filter(doctor => !doctor.profilePending).map((doctor, index) => ({ ...doctor, id: index + 1, visiting: false })),
    services: fallbackServices.map((name, index) => ({ id: index + 1, name: name === "Other" ? "Something else" : name, active: true })),
    hours: openingHours.map((hour, weekday) => ({ weekday, dayName: hour.day, opensAt: toTime(hour.open), closesAt: toTime(hour.close), closed: hour.open === null || hour.close === null })),
  };
}

export default function AppointmentForm({ initialService = "" }: { initialService?: string }) {
  const today = getTodayInSopore();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [service, setService] = useState("");
  const [content, setContent] = useState<ClinicContent>(localClinicContent);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [result, setResult] = useState<RequestSummary | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [customService, setCustomService] = useState("");
  const [review, setReview] = useState<DraftReview>({ name: "", phone: "", email: "", notes: "", doctor: "No preference" });
  const dayName = getDayNameForDate(date);
  const hour = content.hours.find(item => item.dayName === dayName);
  const slots = useMemo(() => getSlots(hour), [hour]);
  const serviceOptions = useMemo(() => content.services, [content]);
  const doctorOptions = useMemo(() => content.doctors.filter(doctor => !doctor.profilePending), [content]);

  useEffect(() => {
    fetch("/api/clinic", { credentials: "same-origin" })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then((data: ClinicContent) => { setContent(data); setApiUnavailable(false); })
      .catch(() => setApiUnavailable(true));
  }, []);

  useEffect(() => {
    if (!initialService) return;
    const requested = normalizeName(initialService);
    const match = serviceOptions.find(option => normalizeName(option.name) === requested)
      ?? (requested.includes("general dental") ? serviceOptions.find(option => normalizeName(option.name).includes("general dental")) : undefined);
    if (match) setService(String(match.id));
  }, [initialService, serviceOptions]);

  function prepareNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const stepFields = form.querySelector<HTMLElement>(`.appointment-step[data-step="${step}"]`);
    const invalid = stepFields?.querySelector<HTMLElement>("input:invalid, select:invalid, textarea:invalid");
    if (invalid && "reportValidity" in invalid) {
      (invalid as HTMLInputElement).reportValidity();
      return;
    }
    if (step === 1) {
      if (!getDayNameForDate(date) || date < today) { setError("Choose a valid date today or later."); return; }
      if (!slots.includes(time)) { setError("Select a time within the clinic's opening hours for that day."); return; }
      const chosen = serviceOptions.find(option => String(option.id) === service);
      if (!chosen) { setError("Choose a service or concern to continue."); return; }
      if (chosen.name === "Something else") {
        const custom = form.elements.namedItem("customService") as HTMLInputElement | null;
        if (!custom?.value.trim()) { custom?.reportValidity(); return; }
      }
    }
    if (step === 2) {
      const data = new FormData(form);
      const doctorSelect = form.elements.namedItem("doctor") as HTMLSelectElement | null;
      setReview({ name: String(data.get("name") ?? ""), phone: String(data.get("phone") ?? ""), email: String(data.get("email") ?? ""), notes: String(data.get("notes") ?? ""), doctor: doctorSelect?.selectedOptions[0]?.textContent ?? "No preference" });
    }
    setStep(current => Math.min(3, current + 1));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setResult(null);
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const requestedDate = String(data.get("date") ?? "");
    const requestedTime = String(data.get("time") ?? "");
    const requestedService = String(data.get("service") ?? "");
    const customService = String(data.get("customService") ?? "").trim();
    const doctorChoice = String(data.get("doctor") ?? "no-preference");
    if (!getDayNameForDate(requestedDate) || requestedDate < today) { setError("Choose a valid date today or later."); setStep(1); return; }
    if (!slots.includes(requestedTime)) { setError("Select a time within the clinic's opening hours for that day."); setStep(1); return; }
    if (requestedService === "Something else" && !customService) { setError("Describe the service or concern you want to ask about."); setStep(1); return; }
    const serviceTitle = requestedService === "Something else" ? customService : serviceOptions.find(option => String(option.id) === requestedService)?.name ?? requestedService;
    const doctorId = /^\d+$/.test(doctorChoice) ? Number(doctorChoice) : null;
    const doctorPreference = doctorChoice === "visiting-doctor" ? "A visiting doctor, if available" : doctorId ? doctorOptions.find(doctor => doctor.id === doctorId)?.name ?? "Preferred doctor" : "No preference";
    setSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), phone: data.get("phone"), email: data.get("email"), date: requestedDate, time: requestedTime, service: requestedService === "Something else" ? "Something else" : serviceTitle, customService, doctorId, doctorPreference, notes: data.get("notes"), website: data.get("website") }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? "The clinic could not receive the request.");
      setResult({ name: String(data.get("name")), date: formatAppointmentDate(requestedDate), day: dayName, time: formatAppointmentTime(requestedTime), service: serviceTitle, doctor: doctorPreference, reference: payload.reference });
      form.reset(); setDate(""); setTime(""); setService(""); setCustomService(""); setStep(1);
    } catch (err) { setError(err instanceof Error ? err.message : "Request could not be sent. Please contact the clinic directly."); }
    finally { setSubmitting(false); }
  }

  const chosenService = serviceOptions.find(option => String(option.id) === service)?.name ?? "";
  return (
    <section className="appointment-section" id="appointment" data-reveal>
      <div className="appointment-inner section-wrap">
        <div className="appointment-intro">
          <span className="eyebrow eyebrow-light"><i /> APPOINTMENT REQUEST</span>
          <h2>Plan a visit,<br /><em>at your pace.</em></h2>
          <p>Choose a date and time during the clinic's opening hours, describe what you need, and select a doctor preference.</p>
          <div className="appointment-disclaimer"><ShieldCheck size={17} /><span>Submitting sends your contact and visit details to the clinic for follow-up. It creates a pending request only—not a confirmed appointment. Please do not include sensitive medical information in notes.</span></div>
          <a className="appointment-instagram" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> Message the clinic on Instagram <ArrowUpRight size={14} /></a>
        </div>
        <div className="appointment-card">
          <div className="appointment-card-heading"><span className="appointment-card-icon"><CalendarDays size={18} /></span><span><b>Request an appointment</b><small>Clinic staff will contact you to confirm availability.</small></span></div>
          <div className="booking-progress" aria-label={`Step ${step} of 3`}><span className="booking-progress-copy">STEP {step} OF 3 <b>{["Visit details", "Your details", "Review request"][step - 1]}</b></span><div className="booking-progress-track" aria-hidden="true"><i style={{ width: `${step * 33.333}%` }} /></div><div className="booking-progress-dots">{[1, 2, 3].map(item => <span key={item} className={item <= step ? "active" : ""}><i>{item < step ? <Check size={11} /> : item}</i>{["Visit", "Contact", "Review"][item - 1]}</span>)}</div></div>
          <form className="appointment-form" noValidate onSubmit={step < 3 ? prepareNext : handleSubmit} onChange={() => { setResult(null); setError(""); }}>
            <div className="appointment-step" data-step="1" hidden={step !== 1}>
              <div className="booking-step-heading"><span>01</span><div><b>Tell us about the visit</b><small>Select the service and a preferred time.</small></div></div>
              <label className="form-field"><span>What would you like help with? <b aria-hidden="true">*</b></span><select name="service" value={service} onChange={event => setService(event.currentTarget.value)} required><option value="">Choose a service</option>{serviceOptions.filter(option => option.active).map(option => <option key={option.id} value={String(option.id)}>{option.name}</option>)}{!serviceOptions.some(option => option.name === "Something else") && <option value="Something else">Something else</option>}</select></label>
              {(chosenService === "Something else" || service === "Something else") && <label className="form-field form-field-wide"><span>Describe what you need <b aria-hidden="true">*</b></span><input name="customService" value={customService} onChange={event => setCustomService(event.currentTarget.value)} maxLength={180} placeholder="What would you like to discuss?" required /></label>}
              <label className="form-field"><span>Appointment date <b aria-hidden="true">*</b></span><input name="date" type="date" min={today} value={date} onChange={event => { setDate(event.currentTarget.value); setTime(""); }} required /><small className="field-help">{dayName ? `Selected day: ${dayName}` : "The day appears after you choose a date."}</small></label>
              <label className="form-field"><span>Preferred time <b aria-hidden="true">*</b></span><select name="time" value={time} onChange={event => setTime(event.currentTarget.value)} disabled={!date || slots.length === 0} required><option value="">{!date ? "Choose a date first" : slots.length ? "Select a time" : "No times listed for this date"}</option>{slots.map(slot => <option key={slot} value={slot}>{formatAppointmentTime(slot)}</option>)}</select><small className="field-help">{date ? `Listed hours: ${formatHourRange(hour)}.` : "Times follow the clinic's published hours."}</small></label>
              <label className="form-field form-field-wide"><span>Preferred doctor</span><select name="doctor" defaultValue="no-preference"><option value="no-preference">No preference</option>{doctorOptions.map(doctor => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}<option value="visiting-doctor">A visiting doctor, if available</option></select></label>
            </div>
            <div className="appointment-step" data-step="2" hidden={step !== 2}>
              <div className="booking-step-heading"><span>02</span><div><b>How can the clinic reach you?</b><small>Contact details are used for follow-up on this request.</small></div></div>
              <label className="form-field form-field-wide"><span>Full name <b aria-hidden="true">*</b></span><input name="name" autoComplete="name" minLength={2} maxLength={120} placeholder="Your name" required /></label>
              <label className="form-field"><span>Phone number <b aria-hidden="true">*</b></span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" minLength={8} maxLength={30} pattern="[+0-9 ()-]{8,30}" placeholder="e.g. +91 98765 43210" required /></label>
              <label className="form-field"><span>Email <small>optional</small></span><input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" /></label>
              <label className="form-field form-field-wide"><span>Anything else? <small>optional</small></span><textarea name="notes" rows={3} maxLength={500} placeholder="Optional note for the clinic. Please do not include sensitive medical information." /></label>
            </div>
            <div className="appointment-step" data-step="3" hidden={step !== 3}>
              <div className="booking-step-heading"><span>03</span><div><b>Review before sending</b><small>Check your request details. The clinic will confirm availability.</small></div></div>
              <div className="booking-review">
                <div><span>VISIT</span><b>{chosenService === "Something else" ? "Other concern" : chosenService}</b><small>{dayName ? `${dayName}, ${formatAppointmentDate(date)}` : "Choose a date"} · {time ? formatAppointmentTime(time) : "Choose a time"}</small><small>Doctor: {review.doctor}</small></div>
                <div><span>CONTACT</span><b>{review.name || "Your name"}</b><small>{review.phone || "Phone number"}{review.email ? ` · ${review.email}` : ""}</small></div>
                {review.notes && <div><span>NOTE</span><small>{review.notes}</small></div>}
              </div>
              {chosenService === "Something else" && <p className="booking-custom-note">Other concern: {customService || "Add a brief description"}</p>}
              <p className="booking-pending-note"><ShieldCheck size={15} /> This is an appointment request, not a confirmed booking.</p>
            </div>
            <input name="website" type="text" className="appointment-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p className="form-privacy form-field-wide"><Clock3 size={14} /> Your details are sent securely to the clinic and retained for follow-up. Do not include sensitive medical information.</p>
            {apiUnavailable && <p className="booking-api-warning form-field-wide" role="status">Online requests are temporarily unavailable. You can still check the clinic's published hours; please contact the clinic directly to ask about availability.</p>}
            {error && <p className="form-error form-field-wide" role="alert">{error}</p>}
            <div className="booking-actions form-field-wide">{step > 1 && <button className="booking-back" type="button" onClick={() => { setError(""); setStep(current => current - 1); }}><ArrowLeft size={14} /> Back</button>}<button className="appointment-submit" type="submit" disabled={submitting}>{submitting ? "Sending request…" : step < 3 ? step === 1 ? "Continue to contact details" : "Review request" : "Send appointment request"} <ArrowUpRight size={15} /></button></div>
          </form>
          {result && <div className="appointment-result" role="status"><b>Request received — appointment not yet confirmed.</b><p>{result.name}, your request is for {result.service} · {result.day}, {result.date} at {result.time}.</p><p>Doctor preference: {result.doctor}. Reference: {result.reference}. The clinic must confirm availability; message them if you need to follow up.</p><a href={instagramUrl} target="_blank" rel="noreferrer">Message the clinic on Instagram <ArrowUpRight size={13} /></a></div>}
        </div>
      </div>
    </section>
  );
}
