import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Instagram,
  MapPin,
  Navigation,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
} from "lucide-react";

const instagramUrl = "https://www.instagram.com/khurooo_dental_clinic/";
const directionsUrl = "https://www.google.com/maps/search/?api=1&query=Khuroo+Dental+Clinic%2C+Tehsil+Road%2C+Sopore%2C+193201";

const services = [
  { icon: Smile, title: "General dental care", detail: "Check-ups and care for everyday dental concerns." },
  { icon: Sparkles, title: "Cosmetic dentistry", detail: "Options to improve the appearance of your smile." },
  { icon: ShieldCheck, title: "Braces & alignment", detail: "Orthodontic consultations and treatment." },
  { icon: Stethoscope, title: "Dental implants", detail: "Implant care and treatment planning." },
  { icon: ArrowRight, title: "Minor oral surgery", detail: "Minor surgical procedures for oral health needs." },
];

const openingHours = [
  ["Monday", "10:00 AM – 7:30 PM"],
  ["Tuesday", "10:00 AM – 7:30 PM"],
  ["Wednesday", "10:00 AM – 7:00 PM"],
  ["Thursday", "10:00 AM – 12:30 PM"],
  ["Friday", "Closed"],
  ["Saturday", "10:00 AM – 7:30 PM"],
  ["Sunday", "9:30 AM – 4:00 PM"],
];

function ToothIllustration() {
  return (
    <div className="tooth-art" aria-hidden="true">
      <div className="tooth-orbit orbit-a" />
      <div className="tooth-orbit orbit-b" />
      <svg className="tooth-line" viewBox="0 0 260 300" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M130 40c-21-20-56-18-72 4-18 26-5 63 3 91 8 31 12 87 33 101 17 12 21-34 36-52 15 18 19 64 36 52 21-14 25-70 33-101 8-28 21-65 3-91-16-22-51-24-72-4Z" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M84 88c13 10 27 13 46 13s33-3 46-13M101 124h58" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".45" />
        <path d="M62 47c11-14 29-20 45-17M198 220c-7 10-15 16-23 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="tooth-label label-top"><span /> Gentle, considered care</span>
      <span className="tooth-label label-bottom"><span /> For every stage of your smile</span>
      <span className="tooth-spark spark-a"><Sparkles size={17} /></span>
      <span className="tooth-spark spark-b"><span /></span>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <div className="topline"><span>KHUROO DENTAL CLINIC</span><span className="topline-center"><span className="open-dot" /> Sopore, Jammu & Kashmir</span><a href={instagramUrl} target="_blank" rel="noreferrer">Follow clinic updates <ArrowUpRight size={13} /></a></div>
      <header className="site-header">
        <a href="#home" className="brand" aria-label="Khuroo Dental Clinic home"><span className="brand-seal"><span>K</span><i /></span><span className="brand-text"><b>Khuroo</b><small>DENTAL CLINIC · SOPORE</small></span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="#care">Dental care</a><a href="#doctor">Your dentist</a><a href="#visit">Plan your visit</a></nav>
        <a className="header-button" href={directionsUrl} target="_blank" rel="noreferrer"><MapPin size={15} /> Find us <ArrowUpRight size={13} /></a>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="location-tag"><MapPin size={13} /> CENTRAL SOPORE · TEHSIL ROAD</div>
          <h1>Care for your<br />smile, <em>close to home.</em></h1>
          <p className="hero-subtitle">Khuroo Dental Clinic provides dental care in the heart of Sopore, led by Dr. Sajid Khuroo.</p>
          <div className="hero-buttons"><a className="primary-button" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> Message the clinic <ArrowUpRight size={15} /></a><a className="quiet-button" href="#care">Explore dental care <ArrowDown size={14} /></a></div>
          <div className="hero-note"><span className="note-icon"><CalendarDays size={16} /></span><span><b>Planning a visit?</b><small>Appointments are recommended before you come in.</small></span></div>
        </div>
        <div className="hero-art"><div className="art-wash" /><ToothIllustration /><div className="location-card"><span className="mini-pin"><MapPin size={15} /></span><span><b>Tehsil Road, Sopore</b><small>Near Water Tanky · Opp. HDFC Bank</small></span><ArrowUpRight size={15} className="location-arrow" /></div></div>
      </section>

      <section className="trust-strip"><span className="trust-lead">YOUR LOCAL DENTAL CLINIC</span><span className="trust-divider" /><span><MapPin size={17} /> Central Sopore</span><span><Stethoscope size={17} /> Led by Dr. Sajid Khuroo</span><span><CalendarDays size={17} /> Appointments recommended</span></section>

      <section className="care-section section-wrap" id="care">
        <div className="section-heading"><span className="eyebrow"><i /> DENTAL CARE</span><h2>Care for the needs<br />behind <em>your smile.</em></h2><p>Ask the clinic about the right next step for you. Treatment depends on an individual dental assessment.</p></div>
        <div className="service-list">{services.map(({ icon: Icon, title, detail }, index) => <article className="service-card" key={title}><span className={`service-icon service-${index}`}><Icon size={20} /></span><span className="service-index">0{index + 1}</span><h3>{title}</h3><p>{detail}</p><span className="service-rule" /></article>)}</div>
        <div className="care-footnote"><ShieldCheck size={15} /><span>Not sure what you need? Contact the clinic to discuss an appointment.</span><a href={instagramUrl} target="_blank" rel="noreferrer">Message on Instagram <ArrowUpRight size={13} /></a></div>
      </section>

      <section className="doctor-section section-wrap" id="doctor">
        <div className="doctor-monogram" aria-hidden="true"><span>SK</span><i /><small>KH</small></div>
        <div className="doctor-copy"><span className="eyebrow"><i /> YOUR DENTIST</span><h2>Meet Dr. Sajid<br /><em>Khuroo.</em></h2><p>Dr. Sajid Khuroo leads Khuroo Dental Clinic on Tehsil Road in Sopore. The clinic offers cosmetic, orthodontic, implant and surgical dental care.</p><a className="doctor-link" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> View clinic updates <ArrowUpRight size={15} /></a></div>
        <div className="doctor-side-note"><span className="quote-mark">“</span><p>Your visit starts with a conversation about your dental concern and the care that may suit you.</p><span className="note-line" /> <small>KHUROO DENTAL CLINIC · SOPORE</small></div>
      </section>

      <section className="visit-section" id="visit">
        <div className="visit-inner section-wrap">
          <div className="visit-intro"><span className="eyebrow eyebrow-light"><i /> PLAN YOUR VISIT</span><h2>Find us in<br /><em>central Sopore.</em></h2><p>We’re on Tehsil Road in the Tawheed Bagh / Khuroo Building area, near Water Tanky and opposite HDFC Bank.</p><a className="map-button" href={directionsUrl} target="_blank" rel="noreferrer"><Navigation size={15} /> Open directions <ArrowUpRight size={14} /></a><div className="pin-line"><MapPin size={14} /><span>Sopore, Baramulla, Jammu and Kashmir 193201</span></div></div>
          <div className="hours-card"><div className="hours-header"><span className="hours-icon"><Clock3 size={18} /></span><span><b>Opening hours</b><small>Weekly clinic schedule</small></span><span className="hours-local">LOCAL TIME</span></div><div className="hours-list">{openingHours.map(([day, hours]) => <div className={`hours-row ${day === "Friday" ? "closed-row" : ""}`} key={day}><span>{day}</span><span>{hours}</span></div>)}</div><div className="hours-foot"><CalendarDays size={14} /><span>Appointments are recommended, especially for the shorter Thursday session.</span></div></div>
        </div>
      </section>

      <section className="arrival-section section-wrap"><div className="arrival-icon"><MapPin size={21} /></div><div><span className="eyebrow"><i /> EASY TO FIND</span><h2>Look for Khuroo Building,<br />opposite HDFC Bank.</h2><p>The clinic is near Water Tanky on Tehsil Road, in Sopore’s central commercial area.</p></div><a className="arrival-map" href={directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15} /></a></section>

      <section className="closing-cta"><div className="closing-decoration decoration-one" /><div className="closing-decoration decoration-two" /><div className="closing-content"><span className="eyebrow eyebrow-light"><i /> KHUROO DENTAL CLINIC</span><h2>Ready to plan<br />your <em>visit?</em></h2><p>Appointments are recommended before visiting. Send the clinic a message on Instagram to ask about availability.</p><a href={instagramUrl} className="closing-button" target="_blank" rel="noreferrer"><Instagram size={17} /> Message @khurooo_dental_clinic <ArrowUpRight size={16} /></a></div><div className="closing-art" aria-hidden="true"><span className="closing-circle circle-one" /><span className="closing-circle circle-two" /><span className="closing-tooth"><Smile size={49} /></span><span className="closing-check"><Check size={17} /></span></div></section>

      <footer className="site-footer"><a href="#home" className="brand footer-brand"><span className="brand-seal"><span>K</span><i /></span><span className="brand-text"><b>Khuroo</b><small>DENTAL CLINIC · SOPORE</small></span></a><span className="footer-address"><MapPin size={13} /> Tehsil Road, Sopore · 193201</span><a className="footer-instagram" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={14} /> Instagram <ArrowUpRight size={12} /></a><span className="footer-bottom">Khuroo Dental Clinic · Sopore, Jammu and Kashmir<span><a href={directionsUrl} target="_blank" rel="noreferrer">Directions</a><a href="#visit">Opening hours</a></span></span></footer>
    </main>
  );
}
