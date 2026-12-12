import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, CalendarDays, Clock3, Instagram, ShieldCheck } from "lucide-react";
import { appointmentServices as fallbackServices, doctorProfiles as fallbackDoctors } from "../clinic-content";
import { formatAppointmentDate, formatAppointmentTime, getDayNameForDate, getTodayInSopore } from "../lib/appointment-utils";

const instagramUrl = "https://www.instagram.com/khurooo_dental_clinic/";
type ApiDoctor = { id: number; name: string; role: string; bio: string; initials: string; visiting: boolean; profilePending: boolean };
type ApiService = { id: number; name: string; active: boolean };
type ApiHour = { weekday: number; dayName: string; opensAt: string | null; closesAt: string | null; closed: boolean };
type ClinicContent = { doctors: ApiDoctor[]; services: ApiService[]; hours: ApiHour[] };
type RequestSummary = { name: string; date: string; day: string; time: string; service: string; reference: string };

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

export default function AppointmentForm() {
  const today = getTodayInSopore();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [service, setService] = useState("");
  const [content, setContent] = useState<ClinicContent | null>(null);
  const [result, setResult] = useState<RequestSummary | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const dayName = getDayNameForDate(date);
  const hour = content?.hours.find(item => item.dayName === dayName);
  const slots = useMemo(() => getSlots(hour), [hour]);

  useEffect(() => {
    fetch("/api/clinic", { credentials: "same-origin" })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then((data: ClinicContent) => setContent(data))
      .catch(() => setContent(null));
  }, []);

  const serviceOptions = content?.services ?? fallbackServices.map((name, id) => ({ id: id + 1, name: name === "Other" ? "Something else" : name, active: true }));
  const doctorOptions = content?.doctors.filter(doctor => doctor.id && !doctor.profilePending) ?? fallbackDoctors.filter(doctor => !doctor.profilePending).map(doctor => ({ id: Number(doctor.id), name: doctor.name, role: doctor.role, bio: doctor.bio, initials: doctor.initials, visiting: false, profilePending: false }));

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
    if (!getDayNameForDate(requestedDate) || requestedDate < today) { setError("Choose a valid date today or later."); return; }
    if (!slots.includes(requestedTime)) { setError("Select a time within the clinic's opening hours for that day."); return; }
    if (requestedService === "Something else" && !customService) { setError("Describe the service or concern you want to ask about."); return; }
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
      setResult({ name: String(data.get("name")), date: formatAppointmentDate(requestedDate), day: dayName, time: formatAppointmentTime(requestedTime), service: serviceTitle, reference: payload.reference });
      form.reset(); setDate(""); setTime(""); setService("");
    } catch (err) { setError(err instanceof Error ? err.message : "Request could not be sent. Please contact the clinic directly."); }
    finally { setSubmitting(false); }
  }

  return (
    <section className="appointment-section" id="appointment">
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
          <form className="appointment-form" onSubmit={handleSubmit} onChange={() => { setResult(null); setError(""); }}>
            <label className="form-field"><span>Full name <b aria-hidden="true">*</b></span><input name="name" autoComplete="name" minLength={2} maxLength={120} placeholder="Your name" required /></label>
            <label className="form-field"><span>Phone number <b aria-hidden="true">*</b></span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" minLength={8} maxLength={30} pattern="[+0-9 ()-]{8,30}" placeholder="e.g. +91 98765 43210" required /></label>
            <label className="form-field"><span>Email <small>optional</small></span><input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" /></label>
            <label className="form-field"><span>Appointment date <b aria-hidden="true">*</b></span><input name="date" type="date" min={today} value={date} onChange={event => { setDate(event.currentTarget.value); setTime(""); }} required /><small className="field-help">{dayName ? `Selected day: ${dayName}` : "The day of the week appears after you choose a date."}</small></label>
            <label className="form-field"><span>Preferred time <b aria-hidden="true">*</b></span><select name="time" value={time} onChange={event => setTime(event.currentTarget.value)} disabled={!date || !content || slots.length === 0} required><option value="">{!content ? "Loading clinic hours…" : !date ? "Choose a date first" : slots.length ? "Select a time" : "No times listed for this date"}</option>{slots.map(slot => <option key={slot} value={slot}>{formatAppointmentTime(slot)}</option>)}</select><small className="field-help">{date ? `Listed hours: ${formatHourRange(hour)}.` : "Times follow the clinic's published hours."}</small></label>
            <label className="form-field"><span>What would you like help with? <b aria-hidden="true">*</b></span><select name="service" value={service} onChange={event => setService(event.currentTarget.value)} required><option value="">Choose a service</option>{serviceOptions.map(option => <option key={option.id} value={String(option.id)}>{option.name}</option>)}{!serviceOptions.some(option => option.name === "Something else") && <option value="Something else">Something else</option>}</select></label>
            {(serviceOptions.find(option => String(option.id) === service)?.name === "Something else" || service === "Something else") && <label className="form-field form-field-wide"><span>Describe what you need <b aria-hidden="true">*</b></span><input name="customService" maxLength={180} placeholder="What would you like to discuss?" required /></label>}
            <label className="form-field"><span>Preferred doctor</span><select name="doctor" defaultValue="no-preference"><option value="no-preference">No preference</option>{doctorOptions.map(doctor => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}<option value="visiting-doctor">A visiting doctor, if available</option></select></label>
            <label className="form-field form-field-wide"><span>Anything else? <small>optional</small></span><textarea name="notes" rows={3} maxLength={500} placeholder="Optional note for the clinic. Please do not include sensitive medical information." /></label>
            <input name="website" type="text" className="appointment-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p className="form-privacy form-field-wide"><Clock3 size={14} /> Your details are sent securely to the clinic and retained for follow-up. Request submission is not a confirmed booking.</p>
            {error && <p className="form-error form-field-wide" role="alert">{error}</p>}
            <button className="appointment-submit form-field-wide" type="submit" disabled={submitting}>{submitting ? "Sending request…" : "Send appointment request"} <ArrowUpRight size={15} /></button>
          </form>
          {result && <div className="appointment-result" role="status"><b>Request received — appointment not yet confirmed.</b><p>{result.name}, your request is for {result.service} · {result.day}, {result.date} at {result.time}.</p><p>Reference: {result.reference}. The clinic will need to confirm availability. If you need to follow up, contact the clinic directly.</p><a href={instagramUrl} target="_blank" rel="noreferrer">Message the clinic on Instagram <ArrowUpRight size={13} /></a></div>}
        </div>
      </div>
    </section>
  );
}
