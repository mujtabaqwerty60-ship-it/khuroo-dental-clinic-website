import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Instagram,
  MapPin,
  Menu,
  Navigation,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";

const instagramUrl = "https://www.instagram.com/khurooo_dental_clinic/";
const address = "Khuroo Dental Clinic, Tehsil Road, Khuroo Building, Tawheed Bagh, opposite HDFC Bank near Water Tanky, Sopore, Baramulla, Jammu and Kashmir 193201";
const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent("Khuroo Dental Clinic, Tehsil Road, Sopore 193201")}&z=15&output=embed`;
const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const openingHours = [
  { day: "Monday", label: "10:00 AM – 7:30 PM", open: 600, close: 1170 },
  { day: "Tuesday", label: "10:00 AM – 7:30 PM", open: 600, close: 1170 },
  { day: "Wednesday", label: "10:00 AM – 7:00 PM", open: 600, close: 1140 },
  { day: "Thursday", label: "10:00 AM – 12:30 PM", open: 600, close: 750 },
  { day: "Friday", label: "Closed", open: null, close: null },
  { day: "Saturday", label: "10:00 AM – 7:30 PM", open: 600, close: 1170 },
  { day: "Sunday", label: "9:30 AM – 4:00 PM", open: 570, close: 960 },
];

const services = [
  { icon: Smile, title: "General dental care", detail: "Check-ups and care for everyday dental concerns.", image: null, alt: "" },
  { icon: Sparkles, title: "Cosmetic dentistry", detail: "Options to improve the appearance of your smile.", image: null, alt: "" },
  { icon: ShieldCheck, title: "Braces & alignment", detail: "Orthodontic consultations and treatment.", image: "/manus-storage/public/async-images/mti8Z9dCcifsmeS2LGFb2e/image-2.webp", alt: "Illustrative close-up of an orthodontic aligner and teeth model" },
  { icon: Stethoscope, title: "Dental implants", detail: "Implant care and treatment planning.", image: "/manus-storage/public/async-images/mti8Z9dCcifsmeS2LGFb2e/image-3.webp", alt: "Illustrative dental implant and crown model" },
  { icon: ArrowRight, title: "Minor oral surgery", detail: "Minor surgical procedures for oral health needs.", image: null, alt: "" },
];

function getTodayInSopore() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

function getSoporeMinutes() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return value("hour") * 60 + value("minute");
}

function getClinicStatus() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const part = (type: string) => parts.find((value) => value.type === type)?.value ?? "0";
  const day = part("weekday");
  const minutes = Number(part("hour")) * 60 + Number(part("minute"));
  const schedule = openingHours.find((entry) => entry.day === day);
  const isOpen = Boolean(schedule?.open !== null && schedule?.open !== undefined && schedule.close !== null && minutes >= schedule.open && minutes < schedule.close);
  const closingLabel = schedule?.close === 1170 ? "7:30 PM" : schedule?.close === 1140 ? "7:00 PM" : schedule?.close === 960 ? "4:00 PM" : "12:30 PM";
  return { day, isOpen, label: isOpen ? `Open now · until ${closingLabel}` : "Closed now · see opening hours" };
}

function formatTime(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;
  return `${twelveHour}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function getSimulatedSlots(date: string) {
  if (!date) return [] as string[];
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const dayName = weekdayNames[weekday];
  const schedule = openingHours.find((entry) => entry.day === dayName)!;
  if (schedule.open === null || schedule.close === null) return [] as string[];
  const latestStart = date === getTodayInSopore() ? getSoporeMinutes() : -1;
  const times: string[] = [];
  for (let minutes = schedule.open; minutes < schedule.close; minutes += 60) {
    if (minutes > latestStart) times.push(formatTime(minutes));
  }
  return times;
}

function ToothIllustration() {
  return (
    <div className="tooth-art" aria-hidden="true">
      <div className="tooth-orbit orbit-a" /><div className="tooth-orbit orbit-b" />
      <svg className="tooth-line" viewBox="0 0 260 300" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M130 40c-21-20-56-18-72 4-18 26-5 63 3 91 8 31 12 87 33 101 17 12 21-34 36-52 15 18 19 64 36 52 21-14 25-70 33-101 8-28 21-65 3-91-16-22-51-24-72-4Z" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M84 88c13 10 27 13 46 13s33-3 46-13M101 124h58" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".45" />
        <path d="M62 47c11-14 29-20 45-17M198 220c-7 10-15 16-23 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="tooth-label label-top"><span /> Gentle, considered care</span><span className="tooth-label label-bottom"><span /> For every stage of your smile</span>
      <span className="tooth-spark spark-a"><Sparkles size={17} /></span><span className="tooth-spark spark-b"><span /></span>
    </div>
  );
}

function BookingForm() {
  const [today, setToday] = useState(getTodayInSopore);
  const [minuteTick, setMinuteTick] = useState(0);
  const [patientName, setPatientName] = useState("");
  const [service, setService] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [understood, setUnderstood] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<null | { name: string; service: string; date: string; time: string; reference: string }>(null);
  const slots = useMemo(() => getSimulatedSlots(date), [date, today, minuteTick]);

  useEffect(() => {
    const timer = window.setInterval(() => { setToday(getTodayInSopore()); setMinuteTick((tick) => tick + 1); }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  function submitSimulation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!getSimulatedSlots(date).includes(time)) {
      setError("Choose an example time during the clinic's listed hours.");
      return;
    }
    if (!understood) {
      setError("Please confirm that you understand this is only a simulation.");
      return;
    }
    const selectedDate = new Date(`${date}T12:00:00Z`);
    const displayDate = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(selectedDate);
    setConfirmation({ name: patientName.trim(), service, date: displayDate, time, reference: `SIM-${Date.now().toString().slice(-6)}` });
  }

  function resetSimulation() {
    setConfirmation(null);
    setPatientName("");
    setService("");
    setDate("");
    setTime("");
    setUnderstood(false);
    setError("");
  }

  return (
    <section className="booking-section section-wrap" id="booking">
      <div className="booking-intro"><span className="eyebrow"><i /> APPOINTMENT REQUEST</span><h2>Choose a time<br /><em>to explore.</em></h2><p>Try the form using the clinic's posted hours. This preview does not check real availability or send an appointment to the clinic.</p><div className="simulation-badge"><span /> SIMULATION ONLY · NO REAL BOOKING</div></div>
      <div className="booking-panel">
        {confirmation ? (
          <div className="booking-confirmation" role="status" aria-live="polite">
            <span className="confirmation-icon"><Check size={23} /></span><span className="confirmation-overline">SIMULATED CONFIRMATION</span><h3>Thanks, {confirmation.name}.</h3><p>This is a preview only. The clinic has not received this request, and no appointment is reserved.</p>
            <div className="confirmation-details"><div><span>SERVICE</span><b>{confirmation.service}</b></div><div><span>EXAMPLE TIME</span><b>{confirmation.date} · {confirmation.time}</b></div><div><span>PREVIEW REFERENCE</span><b>{confirmation.reference}</b></div></div>
            <a className="primary-button" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={15} /> Message the clinic to request a real visit <ArrowUpRight size={14} /></a>
            <button className="reset-booking" type="button" onClick={resetSimulation}>Try the simulation again</button>
          </div>
        ) : (
          <form className="booking-form" onSubmit={submitSimulation}>
            <div className="form-heading"><div><span className="form-step">A QUICK PREVIEW</span><h3>Appointment details</h3></div><CalendarDays size={21} /></div>
            <label className="form-field"><span>Your name</span><input autoComplete="name" type="text" name="patientName" placeholder="Enter your name" value={patientName} onChange={(event) => setPatientName(event.target.value)} required maxLength={80} /></label>
            <label className="form-field"><span>What would you like to ask about?</span><select name="service" value={service} onChange={(event) => setService(event.target.value)} required><option value="" disabled>Select a service</option>{services.map((item) => <option key={item.title} value={item.title}>{item.title}</option>)}</select></label>
            <div className="form-row"><label className="form-field"><span>Preferred date</span><input type="date" name="date" min={today} value={date} onChange={(event) => { setDate(event.target.value); setTime(""); setError(""); }} required /></label><label className="form-field"><span>Example time</span><select name="time" value={time} onChange={(event) => { setTime(event.target.value); setError(""); }} required disabled={!date || slots.length === 0}><option value="" disabled>{!date ? "Choose a date first" : slots.length ? "Select a time" : "No example times"}</option>{slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}</select></label></div>
            {date && slots.length === 0 && <p className="closed-date-note"><Clock3 size={14} /> No example slots for this date. The clinic is closed that day or the listed hours have ended.</p>}
            <label className="simulation-consent"><input type="checkbox" checked={understood} onChange={(event) => setUnderstood(event.target.checked)} required /><span>I understand this is a simulation. It will not reach the clinic or reserve a time.</span></label>
            {error && <p className="booking-error" role="alert">{error}</p>}
            <button className="booking-submit" type="submit">Show instant confirmation <ArrowRight size={15} /></button>
            <p className="form-disclaimer">No phone number, email or health details are requested. Form entries stay in this page and are not sent or saved.</p>
          </form>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [clinicStatus, setClinicStatus] = useState(getClinicStatus);

  useEffect(() => {
    const timer = window.setInterval(() => setClinicStatus(getClinicStatus()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.open(directionsUrl, "_blank", "noopener,noreferrer");
    }
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <div className="topline"><span>KHUROO DENTAL CLINIC</span><span className="topline-center"><span className="open-dot" /> Sopore, Jammu & Kashmir</span><a href={instagramUrl} target="_blank" rel="noreferrer">Follow clinic updates <ArrowUpRight size={13} /></a></div>
      <header className="site-header">
        <a href="#home" className="brand" aria-label="Khuroo Dental Clinic home" onClick={closeMenu}><img className="brand-logo" src="/khuroo-dental-logo.webp" alt="Khuroo Dental Clinic logo" /><span className="brand-text"><b>Khuroo</b><small>DENTAL CLINIC · SOPORE</small></span></a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        <nav id="main-navigation" className={`main-nav ${menuOpen ? "menu-open" : ""}`} aria-label="Main navigation"><a href="#care" onClick={closeMenu}>Dental care</a><a href="#doctor" onClick={closeMenu}>Your dentist</a><a href="#visit" onClick={closeMenu}>Plan your visit</a><a href="#booking" onClick={closeMenu}>Appointment preview</a><a className="mobile-nav-cta" href={instagramUrl} target="_blank" rel="noreferrer" onClick={closeMenu}><Instagram size={14} /> Message the clinic</a></nav>
        <a className="header-button" href="#booking">Try booking preview <ArrowDown size={13} /></a>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy"><div className="location-tag"><MapPin size={13} /> CENTRAL SOPORE · TEHSIL ROAD</div><h1>Care for your<br />smile, <em>close to home.</em></h1><p className="hero-subtitle">Khuroo Dental Clinic provides dental care in the heart of Sopore, led by Dr. Sajid Khuroo.</p><div className="hero-buttons"><a className="primary-button" href="#booking"><CalendarDays size={16} /> Try appointment preview <ArrowDown size={15} /></a><a className="quiet-button" href="#care">Explore dental care <ArrowDown size={14} /></a></div><div className="hero-note"><span className="note-icon"><CalendarDays size={16} /></span><span><b>Planning a visit?</b><small>Appointments are recommended before you come in.</small></span></div></div>
        <div className="hero-art"><div className="art-wash" /><ToothIllustration /><div className="hero-photo"><img src="/manus-storage/public/async-images/mti8Z9dCcifsmeS2LGFb2e/image-1.webp" alt="Illustrative dental-care still life in the clinic's ivory and gold palette" /><span>Dental care · Khuroo Dental Clinic</span></div><div className="location-card"><span className="mini-pin"><MapPin size={15} /></span><span><b>Tehsil Road, Sopore</b><small>Near Water Tanky · Opp. HDFC Bank</small></span><ArrowUpRight size={15} className="location-arrow" /></div></div>
      </section>

      <section className="trust-strip"><span className="trust-lead">YOUR LOCAL DENTAL CLINIC</span><span className="trust-divider" /><span><MapPin size={17} /> Central Sopore</span><span><Stethoscope size={17} /> Led by Dr. Sajid Khuroo</span><span><CalendarDays size={17} /> Appointments recommended</span></section>

      <BookingForm />

      <section className="care-section section-wrap" id="care"><div className="section-heading"><span className="eyebrow"><i /> DENTAL CARE</span><h2>Care for the needs<br />behind <em>your smile.</em></h2><p>Ask the clinic about the right next step for you. Treatment depends on an individual dental assessment.</p></div><div className="service-list">{services.map(({ icon: Icon, title, detail, image, alt }, index) => <article className={`service-card ${image ? "has-service-image" : ""}`} key={title}>{image ? <img className="service-photo" src={image} alt={alt} loading="lazy" /> : <span className={`service-icon service-${index}`}><Icon size={20} /></span>}<span className="service-index">0{index + 1}</span><h3>{title}</h3><p>{detail}</p><span className="service-rule" /></article>)}</div><div className="care-footnote"><ShieldCheck size={15} /><span>Not sure what you need? Contact the clinic to discuss an appointment.</span><a href={instagramUrl} target="_blank" rel="noreferrer">Message on Instagram <ArrowUpRight size={13} /></a></div><p className="image-note">Dental-care images are illustrative.</p></section>

      <section className="doctor-section section-wrap" id="doctor"><div className="doctor-monogram" aria-hidden="true"><span>SK</span><i /><small>KH</small></div><div className="doctor-copy"><span className="eyebrow"><i /> YOUR DENTIST</span><h2>Meet Dr. Sajid<br /><em>Khuroo.</em></h2><p>Dr. Sajid Khuroo leads Khuroo Dental Clinic on Tehsil Road in Sopore. The clinic offers cosmetic, orthodontic, implant and surgical dental care.</p><a className="doctor-link" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> View clinic updates <ArrowUpRight size={15} /></a></div><div className="doctor-side-note"><span className="quote-mark">“</span><p>Your visit starts with a conversation about your dental concern and the care that may suit you.</p><span className="note-line" /> <small>KHUROO DENTAL CLINIC · SOPORE</small></div></section>

      <section className="visit-section" id="visit"><div className="visit-inner section-wrap"><div className="visit-intro"><span className="eyebrow eyebrow-light"><i /> PLAN YOUR VISIT</span><h2>Find us in<br /><em>central Sopore.</em></h2><p>We’re on Tehsil Road in the Tawheed Bagh / Khuroo Building area, near Water Tanky and opposite HDFC Bank.</p><a className="map-button" href={directionsUrl} target="_blank" rel="noreferrer"><Navigation size={15} /> Open directions <ArrowUpRight size={14} /></a><button className="copy-address" type="button" onClick={copyAddress}>{copied ? <Check size={14} /> : <ArrowRight size={14} />}{copied ? "Address copied" : "Copy clinic address"}</button><div className="pin-line"><MapPin size={14} /><span>Sopore, Baramulla, Jammu and Kashmir 193201</span></div></div><div className="visit-tools"><div className="hours-card"><div className="hours-header"><span className="hours-icon"><Clock3 size={18} /></span><span><b>Opening hours</b><small>Weekly clinic schedule</small></span><span className={`live-status ${clinicStatus.isOpen ? "is-open" : "is-closed"}`}><i />{clinicStatus.label}</span></div><div className="hours-list">{openingHours.map(({ day, label }) => <div className={`hours-row ${day === "Friday" ? "closed-row" : ""} ${clinicStatus.day === day ? "today-row" : ""}`} key={day}><span>{day}{clinicStatus.day === day && <b className="today-label">TODAY</b>}</span><span>{label}</span></div>)}</div><div className="hours-foot"><CalendarDays size={14} /><span>Appointments are recommended, especially for the shorter Thursday session.</span></div></div><div className="map-frame"><iframe src={mapEmbedUrl} title="Map to Khuroo Dental Clinic in Sopore" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><a href={directionsUrl} target="_blank" rel="noreferrer"><Navigation size={13} /> Open larger map <ArrowUpRight size={12} /></a></div></div></div></section>

      <section className="arrival-section section-wrap"><div className="arrival-icon"><MapPin size={21} /></div><div><span className="eyebrow"><i /> EASY TO FIND</span><h2>Look for Khuroo Building,<br />opposite HDFC Bank.</h2><p>The clinic is near Water Tanky on Tehsil Road, in Sopore’s central commercial area.</p></div><a className="arrival-map" href={directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15} /></a></section>

      <section className="closing-cta"><div className="closing-decoration decoration-one" /><div className="closing-decoration decoration-two" /><div className="closing-content"><span className="eyebrow eyebrow-light"><i /> KHUROO DENTAL CLINIC</span><h2>Ready to plan<br />your <em>visit?</em></h2><p>Appointments are recommended before visiting. Send the clinic a message on Instagram to ask about availability.</p><a href={instagramUrl} className="closing-button" target="_blank" rel="noreferrer"><Instagram size={17} /> Message @khurooo_dental_clinic <ArrowUpRight size={16} /></a></div><div className="closing-art" aria-hidden="true"><span className="closing-circle circle-one" /><span className="closing-circle circle-two" /><span className="closing-tooth"><Smile size={49} /></span><span className="closing-check"><Check size={17} /></span></div></section>

      <footer className="site-footer"><a href="#home" className="brand footer-brand"><img className="brand-logo" src="/khuroo-dental-logo.webp" alt="" /><span className="brand-text"><b>Khuroo</b><small>DENTAL CLINIC · SOPORE</small></span></a><span className="footer-address"><MapPin size={13} /> Tehsil Road, Sopore · 193201</span><a className="footer-instagram" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={14} /> Instagram <ArrowUpRight size={12} /></a><span className="footer-bottom">Khuroo Dental Clinic · Sopore, Jammu and Kashmir<span><a href={directionsUrl} target="_blank" rel="noreferrer">Directions</a><a href="#visit">Opening hours</a></span></span></footer>
    </main>
  );
}
