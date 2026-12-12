import { useState, type FormEvent } from "react";
import { ArrowUpRight, CalendarDays, Clock3, Instagram, ShieldCheck } from "lucide-react";
import { appointmentServices, doctorProfiles } from "../clinic-content";
import {
  formatAppointmentDate,
  formatAppointmentTime,
  getAppointmentSlotsForDate,
  getDayNameForDate,
  getScheduleForDate,
  getTodayInSopore,
} from "../lib/appointment-utils";

const instagramUrl = "https://www.instagram.com/khurooo_dental_clinic/";

type RequestSummary = {
  name: string;
  date: string;
  day: string;
  time: string;
  service: string;
  doctor: string;
};

function getField(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export default function AppointmentForm() {
  const today = getTodayInSopore();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [service, setService] = useState("");
  const [result, setResult] = useState<RequestSummary | null>(null);
  const [error, setError] = useState("");

  const dayName = getDayNameForDate(date);
  const schedule = getScheduleForDate(date);
  const slots = getAppointmentSlotsForDate(date);

  function clearResult() {
    setResult(null);
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearResult();

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const requestedDate = getField(data, "date");
    const requestedTime = getField(data, "time");
    const requestedService = getField(data, "service");
    const customService = getField(data, "customService");
    const requestedDoctor = getField(data, "doctor");
    const requestedDay = getDayNameForDate(requestedDate);
    const availableSlots = getAppointmentSlotsForDate(requestedDate);

    if (!requestedDay || requestedDate < today) {
      setError("Choose a valid date today or later.");
      return;
    }
    if (!availableSlots.includes(requestedTime)) {
      setError("Choose an appointment time during the clinic's listed opening hours.");
      return;
    }
    if (requestedService === "Other" && !customService) {
      setError("Please describe the service or concern you want to ask about.");
      return;
    }

    const doctor =
      requestedDoctor === "no-preference"
        ? "No preference"
        : requestedDoctor === "visiting-doctor"
          ? "A visiting doctor (subject to availability)"
          : doctorProfiles.find(profile => profile.id === requestedDoctor)?.name ?? "No preference";

    setResult({
      name: getField(data, "name"),
      date: formatAppointmentDate(requestedDate),
      day: requestedDay,
      time: formatAppointmentTime(requestedTime),
      service: requestedService === "Other" ? customService : requestedService,
      doctor,
    });
  }

  return (
    <section className="appointment-section" id="appointment">
      <div className="appointment-inner section-wrap">
        <div className="appointment-intro">
          <span className="eyebrow eyebrow-light"><i /> APPOINTMENT REQUEST</span>
          <h2>Plan a visit,<br /><em>at your pace.</em></h2>
          <p>Choose a date and time during the clinic's listed hours, tell us what you would like help with, and select a doctor preference.</p>
          <div className="appointment-disclaimer">
            <ShieldCheck size={17} />
            <span>This is a front-end request form only. It does not send, store, or confirm appointments. Please contact the clinic to check availability and arrange your visit.</span>
          </div>
          <a className="appointment-instagram" href={instagramUrl} target="_blank" rel="noreferrer">
            <Instagram size={16} /> Message the clinic on Instagram <ArrowUpRight size={14} />
          </a>
        </div>

        <div className="appointment-card">
          <div className="appointment-card-heading">
            <span className="appointment-card-icon"><CalendarDays size={18} /></span>
            <span><b>Prepare your visit details</b><small>All fields marked required must be completed.</small></span>
          </div>

          <form className="appointment-form" onSubmit={handleSubmit} onChange={clearResult}>
            <label className="form-field">
              <span>Full name <b aria-hidden="true">*</b></span>
              <input name="name" type="text" autoComplete="name" minLength={2} maxLength={100} placeholder="Your name" required />
            </label>

            <label className="form-field">
              <span>Phone number <b aria-hidden="true">*</b></span>
              <input name="phone" type="tel" inputMode="tel" autoComplete="tel" minLength={8} maxLength={20} pattern="[+0-9 ()-]{8,20}" placeholder="e.g. +91 98765 43210" required />
            </label>

            <label className="form-field">
              <span>Email <small>optional</small></span>
              <input name="email" type="email" autoComplete="email" maxLength={150} placeholder="you@example.com" />
            </label>

            <label className="form-field">
              <span>Appointment date <b aria-hidden="true">*</b></span>
              <input name="date" type="date" min={today} value={date} onChange={event => { setDate(event.currentTarget.value); setTime(""); }} required />
              <small className="field-help">{dayName ? `Selected day: ${dayName}` : "The day of the week appears after you choose a date."}</small>
            </label>

            <label className="form-field">
              <span>Preferred time <b aria-hidden="true">*</b></span>
              <select name="time" value={time} onChange={event => setTime(event.currentTarget.value)} disabled={!date || slots.length === 0} required>
                <option value="">{!date ? "Choose a date first" : slots.length ? "Select a time" : "No slots listed for this date"}</option>
                {slots.map(slot => <option key={slot} value={slot}>{formatAppointmentTime(slot)}</option>)}
              </select>
              <small className="field-help">{!date ? "Available times follow the clinic's published hours." : schedule?.open == null ? `${dayName} is listed as closed.` : `Listed hours: ${schedule.label}.`}</small>
            </label>

            <label className="form-field">
              <span>What would you like help with? <b aria-hidden="true">*</b></span>
              <select name="service" value={service} onChange={event => setService(event.currentTarget.value)} required>
                <option value="">Choose a service</option>
                {appointmentServices.map(option => <option key={option} value={option}>{option === "Other" ? "Something else" : option}</option>)}
              </select>
            </label>

            {service === "Other" && (
              <label className="form-field form-field-wide">
                <span>Describe what you need <b aria-hidden="true">*</b></span>
                <input name="customService" type="text" maxLength={160} placeholder="What would you like to discuss?" required />
              </label>
            )}

            <label className="form-field">
              <span>Preferred doctor</span>
              <select name="doctor" defaultValue="no-preference">
                <option value="no-preference">No preference</option>
                {doctorProfiles.filter(profile => !profile.profilePending).map(profile => (
                  <option key={profile.id} value={profile.id}>{profile.name}</option>
                ))}
                <option value="visiting-doctor">A visiting doctor, if available</option>
              </select>
            </label>

            <label className="form-field form-field-wide">
              <span>Anything else? <small>optional</small></span>
              <textarea name="notes" rows={3} maxLength={500} placeholder="Optional note for the clinic. Please do not include sensitive medical information." />
            </label>

            <p className="form-privacy form-field-wide"><Clock3 size={14} /> Details remain in this page only; they are not transmitted or saved.</p>

            {error && <p className="form-error form-field-wide" role="alert">{error}</p>}

            <button className="appointment-submit form-field-wide" type="submit">Prepare appointment details <ArrowUpRight size={15} /></button>
          </form>

          {result && (
            <div className="appointment-result" role="status">
              <b>Details prepared — no appointment is booked.</b>
              <p>{result.name}, your request details are: {result.service} · {result.day}, {result.date} at {result.time} · {result.doctor}.</p>
              <p>Nothing has been sent or saved. Contact the clinic to check availability and confirm your visit.</p>
              <a href={instagramUrl} target="_blank" rel="noreferrer">Message the clinic on Instagram <ArrowUpRight size={13} /></a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
