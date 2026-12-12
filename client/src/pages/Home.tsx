import { useEffect, useState } from "react";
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
const staticBase = "/";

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
  { icon: Smile, title: "General dental care", detail: "Check-ups and care for everyday dental concerns.", image: `${staticBase}clinic-images/general-care-320.webp`, srcSet: `${staticBase}clinic-images/general-care-320.webp 320w, ${staticBase}clinic-images/general-care-640.webp 640w`, alt: "Close-up of a dental check-up using a mirror and examination instrument" },
  { icon: Sparkles, title: "Cosmetic dentistry", detail: "Options to improve the appearance of your smile.", image: `${staticBase}clinic-images/cosmetic-dentistry-320.webp`, srcSet: `${staticBase}clinic-images/cosmetic-dentistry-320.webp 320w, ${staticBase}clinic-images/cosmetic-dentistry-640.webp 640w`, alt: "Close-up view of teeth and gums" },
  { icon: ShieldCheck, title: "Braces & alignment", detail: "Orthodontic consultations and treatment.", image: `${staticBase}clinic-images/image-2-320.webp`, srcSet: `${staticBase}clinic-images/image-2-320.webp 320w, ${staticBase}clinic-images/image-2-640.webp 640w`, alt: "Illustrative close-up of an orthodontic aligner and teeth model" },
  { icon: Stethoscope, title: "Dental implants", detail: "Implant care and treatment planning.", image: `${staticBase}clinic-images/image-3-320.webp`, srcSet: `${staticBase}clinic-images/image-3-320.webp 320w, ${staticBase}clinic-images/image-3-640.webp 640w`, alt: "Illustrative dental implant and crown model" },
  { icon: ArrowRight, title: "Minor oral surgery", detail: "Minor surgical procedures for oral health needs.", image: `${staticBase}clinic-images/minor-oral-surgery-320.webp`, srcSet: `${staticBase}clinic-images/minor-oral-surgery-320.webp 320w, ${staticBase}clinic-images/minor-oral-surgery-640.webp 640w`, alt: "Gloved hands demonstrate tooth anatomy with a cross-section model" },
];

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
        <a href="#home" className="brand" aria-label="Khuroo Dental Clinic home" onClick={closeMenu}><img className="brand-logo" src={`${staticBase}khuroo-dental-logo-96.webp`} srcSet={`${staticBase}khuroo-dental-logo-96.webp 96w, ${staticBase}khuroo-dental-logo-192.webp 192w`} sizes="48px" alt="Khuroo Dental Clinic logo" decoding="async" /><span className="brand-text"><b>Khuroo</b><small>DENTAL CLINIC · SOPORE</small></span></a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        <nav id="main-navigation" className={`main-nav ${menuOpen ? "menu-open" : ""}`} aria-label="Main navigation"><a href="#care" onClick={closeMenu}>Dental care</a><a href="#doctor" onClick={closeMenu}>Your dentist</a><a href="#visit" onClick={closeMenu}>Plan your visit</a><a className="mobile-nav-cta" href={instagramUrl} target="_blank" rel="noreferrer" onClick={closeMenu}><Instagram size={14} /> Message the clinic</a></nav>
        <a className="header-button" href={instagramUrl} target="_blank" rel="noreferrer">Message the clinic <ArrowUpRight size={13} /></a>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy"><div className="location-tag"><MapPin size={13} /> CENTRAL SOPORE · TEHSIL ROAD</div><h1>Care for your<br />smile, <em>close to home.</em></h1><p className="hero-subtitle">Khuroo Dental Clinic provides dental care in the heart of Sopore, led by Dr. Sajid Khuroo.</p><div className="hero-buttons"><a className="primary-button" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> Message the clinic <ArrowUpRight size={15} /></a><a className="quiet-button" href="#care">Explore dental care <ArrowDown size={14} /></a></div><div className="hero-note"><span className="note-icon"><CalendarDays size={16} /></span><span><b>Planning a visit?</b><small>Appointments are recommended before you come in.</small></span></div></div>
        <div className="hero-art"><div className="art-wash" /><ToothIllustration /><div className="hero-photo"><img src={`${staticBase}clinic-images/image-1-320.webp`} srcSet={`${staticBase}clinic-images/image-1-320.webp 320w, ${staticBase}clinic-images/image-1-640.webp 640w`} sizes="(max-width: 400px) 132px, (max-width: 720px) 155px, (max-width: 1000px) 180px, 208px" alt="Illustrative dental-care still life in the clinic's ivory and gold palette" decoding="async" /><span>Dental care · Khuroo Dental Clinic</span></div><div className="location-card"><span className="mini-pin"><MapPin size={15} /></span><span><b>Tehsil Road, Sopore</b><small>Near Water Tanky · Opp. HDFC Bank</small></span><ArrowUpRight size={15} className="location-arrow" /></div></div>
      </section>

      <section className="trust-strip"><span className="trust-lead">YOUR LOCAL DENTAL CLINIC</span><span className="trust-divider" /><span><MapPin size={17} /> Central Sopore</span><span><Stethoscope size={17} /> Led by Dr. Sajid Khuroo</span><span><CalendarDays size={17} /> Appointments recommended</span></section>

      <section className="care-section section-wrap" id="care"><div className="section-heading"><span className="eyebrow"><i /> DENTAL CARE</span><h2>Care for the needs<br />behind <em>your smile.</em></h2><p>Ask the clinic about the right next step for you. Treatment depends on an individual dental assessment.</p></div><div className="service-list">{services.map(({ icon: Icon, title, detail, image, srcSet, alt }, index) => <article className={`service-card ${image ? "has-service-image" : ""}`} key={title}>{image ? <img className="service-photo" src={image} srcSet={srcSet ?? undefined} sizes="(max-width: 720px) 50vw, (max-width: 1000px) 34vw, 22vw" alt={alt} loading="lazy" decoding="async" /> : <span className={`service-icon service-${index}`}><Icon size={20} /></span>}<span className="service-index">0{index + 1}</span><h3>{title}</h3><p>{detail}</p><span className="service-rule" /></article>)}</div><div className="care-footnote"><ShieldCheck size={15} /><span>Not sure what you need? Contact the clinic to discuss an appointment.</span><a href={instagramUrl} target="_blank" rel="noreferrer">Message on Instagram <ArrowUpRight size={13} /></a></div><p className="image-note">Dental-care images are illustrative.</p></section>

      <section className="doctor-section section-wrap" id="doctor"><div className="doctor-monogram" aria-hidden="true"><span>SK</span><i /><small>KH</small></div><div className="doctor-copy"><span className="eyebrow"><i /> YOUR DENTIST</span><h2>Meet Dr. Sajid<br /><em>Khuroo.</em></h2><p>Dr. Sajid Khuroo leads Khuroo Dental Clinic on Tehsil Road in Sopore. The clinic offers cosmetic, orthodontic, implant and surgical dental care.</p><a className="doctor-link" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> View clinic updates <ArrowUpRight size={15} /></a></div><div className="doctor-side-note"><span className="quote-mark">“</span><p>Your visit starts with a conversation about your dental concern and the care that may suit you.</p><span className="note-line" /> <small>KHUROO DENTAL CLINIC · SOPORE</small></div></section>

      <section className="visit-section" id="visit"><div className="visit-inner section-wrap"><div className="visit-intro"><span className="eyebrow eyebrow-light"><i /> PLAN YOUR VISIT</span><h2>Find us in<br /><em>central Sopore.</em></h2><p>We’re on Tehsil Road in the Tawheed Bagh / Khuroo Building area, near Water Tanky and opposite HDFC Bank.</p><a className="map-button" href={directionsUrl} target="_blank" rel="noreferrer"><Navigation size={15} /> Open directions <ArrowUpRight size={14} /></a><button className="copy-address" type="button" onClick={copyAddress}>{copied ? <Check size={14} /> : <ArrowRight size={14} />}{copied ? "Address copied" : "Copy clinic address"}</button><div className="pin-line"><MapPin size={14} /><span>Sopore, Baramulla, Jammu and Kashmir 193201</span></div></div><div className="visit-tools"><div className="hours-card"><div className="hours-header"><span className="hours-icon"><Clock3 size={18} /></span><span><b>Opening hours</b><small>Weekly clinic schedule</small></span><span className={`live-status ${clinicStatus.isOpen ? "is-open" : "is-closed"}`}><i />{clinicStatus.label}</span></div><div className="hours-list">{openingHours.map(({ day, label }) => <div className={`hours-row ${day === "Friday" ? "closed-row" : ""} ${clinicStatus.day === day ? "today-row" : ""}`} key={day}><span>{day}{clinicStatus.day === day && <b className="today-label">TODAY</b>}</span><span>{label}</span></div>)}</div><div className="hours-foot"><CalendarDays size={14} /><span>Appointments are recommended, especially for the shorter Thursday session.</span></div></div><div className="map-frame"><iframe src={mapEmbedUrl} title="Map to Khuroo Dental Clinic in Sopore" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><a href={directionsUrl} target="_blank" rel="noreferrer"><Navigation size={13} /> Open larger map <ArrowUpRight size={12} /></a></div></div></div></section>

      <section className="arrival-section section-wrap"><div className="arrival-icon"><MapPin size={21} /></div><div><span className="eyebrow"><i /> EASY TO FIND</span><h2>Look for Khuroo Building,<br />opposite HDFC Bank.</h2><p>The clinic is near Water Tanky on Tehsil Road, in Sopore’s central commercial area.</p></div><a className="arrival-map" href={directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15} /></a></section>

      <section className="closing-cta"><div className="closing-decoration decoration-one" /><div className="closing-decoration decoration-two" /><div className="closing-content"><span className="eyebrow eyebrow-light"><i /> KHUROO DENTAL CLINIC</span><h2>Ready to plan<br />your <em>visit?</em></h2><p>Appointments are recommended before visiting. Send the clinic a message on Instagram to ask about availability.</p><a href={instagramUrl} className="closing-button" target="_blank" rel="noreferrer"><Instagram size={17} /> Message @khurooo_dental_clinic <ArrowUpRight size={16} /></a></div><div className="closing-art" aria-hidden="true"><span className="closing-circle circle-one" /><span className="closing-circle circle-two" /><span className="closing-tooth"><Smile size={49} /></span><span className="closing-check"><Check size={17} /></span></div></section>

      <footer className="site-footer"><a href="#home" className="brand footer-brand"><img className="brand-logo" src={`${staticBase}khuroo-dental-logo-96.webp`} srcSet={`${staticBase}khuroo-dental-logo-96.webp 96w, ${staticBase}khuroo-dental-logo-192.webp 192w`} sizes="48px" alt="" decoding="async" /><span className="brand-text"><b>Khuroo</b><small>DENTAL CLINIC · SOPORE</small></span></a><span className="footer-address"><MapPin size={13} /> Tehsil Road, Sopore · 193201</span><a className="footer-instagram" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={14} /> Instagram <ArrowUpRight size={12} /></a><span className="footer-bottom">Khuroo Dental Clinic · Sopore, Jammu and Kashmir<span><a href={directionsUrl} target="_blank" rel="noreferrer">Directions</a><a href="#visit">Opening hours</a></span></span></footer>
    </main>
  );
}
