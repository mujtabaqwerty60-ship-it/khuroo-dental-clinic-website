import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  ClipboardList,
  Clock3,
  HeartPulse,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Workflow,
  X,
} from "lucide-react";

const setupUrl = "https://www.instagram.com/itkartik.ai/";

const benefits = [
  {
    icon: MessageCircle,
    number: "01",
    title: "Fewer calls to answer",
    text: "Patients can ask for an appointment on WhatsApp, even when reception is busy.",
    tone: "mint",
  },
  {
    icon: ShieldCheck,
    number: "02",
    title: "No double-booked slots",
    text: "Availability is checked against the selected doctor's Google Calendar before a time is offered.",
    tone: "blue",
  },
  {
    icon: Bell,
    number: "03",
    title: "A timely nudge to show up",
    text: "Automatic reminders go out a day and two hours before the appointment.",
    tone: "peach",
  },
  {
    icon: Users,
    number: "04",
    title: "Open slots find a patient",
    text: "When someone cancels, the next patient on that doctor's waitlist gets the offer.",
    tone: "lavender",
  },
];

const steps = [
  { id: "01", title: "A patient says hello", text: "They message “Appointment” on WhatsApp. The chat asks for their name and a short description of what they need." },
  { id: "02", title: "They choose a doctor", text: "The patient selects from your clinic's doctors or specialties, then shares a date in their own words." },
  { id: "03", title: "Only free times appear", text: "AI understands dates like “tomorrow” or “12 Dec”. The system checks that doctor's calendar and offers available slots." },
  { id: "04", title: "One tap confirms it", text: "The patient picks a time. The calendar is booked, the appointment is recorded, and WhatsApp sends a confirmation." },
];

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <HeartPulse size={20} strokeWidth={2.3} />
    </span>
  );
}

function PhonePreview() {
  return (
    <div className="phone-wrap" aria-label="Illustration of an appointment booking on WhatsApp">
      <div className="phone-shadow" />
      <div className="phone">
        <div className="phone-island" />
        <div className="phone-topline"><span>9:41</span><span className="phone-signals">●●● ▰</span></div>
        <div className="chat-head">
          <span className="chat-avatar"><HeartPulse size={17} /></span>
          <span><strong>Willow Family Clinic</strong><small>Business account</small></span>
          <span className="chat-dots">•••</span>
        </div>
        <div className="chat-date">TODAY</div>
        <div className="chat-bubble patient-bubble">Appointment<small>9:32 AM</small></div>
        <div className="chat-bubble clinic-bubble">Hi Maya! Which doctor would you like to see?<small>9:32 AM <CheckCheck size={12} /></small></div>
        <div className="chat-choice">Dr. Mira · Family medicine <ArrowUpRight size={13} /></div>
        <div className="chat-bubble patient-bubble short-bubble">Tomorrow, please<small>9:34 AM</small></div>
        <div className="chat-bubble clinic-bubble">A few times are available:<br /><span className="slot-chip">10:30 AM</span><span className="slot-chip active-slot">11:00 AM</span><span className="slot-chip">2:30 PM</span><small>9:34 AM <CheckCheck size={12} /></small></div>
        <div className="booked-note"><span><Check size={13} /></span> Appointment booked <b>11:00 AM</b></div>
        <div className="phone-input"><span>Message</span><span className="input-send"><ArrowUpRight size={14} /></span></div>
      </div>
      <div className="float-card float-confirm"><span className="float-icon"><CalendarCheck size={17} /></span><span><b>Slot confirmed</b><small>Tomorrow · 11:00 AM</small></span><Check size={16} className="float-check" /></div>
      <div className="float-card float-reminder"><span className="reminder-dot" /><span><b>Reminder scheduled</b><small>1 day before</small></span></div>
      <span className="hero-sparkle sparkle-one"><Sparkles size={20} /></span>
      <span className="hero-sparkle sparkle-two"><span /></span>
    </div>
  );
}

function DashboardPreview() {
  const rows = [
    { initials: "AM", name: "Aarav Mehta", kind: "General check-up", time: "09:30 AM", doctor: "Dr. Mira", status: "Confirmed", color: "green" },
    { initials: "SK", name: "Sara Khan", kind: "Dental consultation", time: "10:00 AM", doctor: "Dr. Dev", status: "Needs reply", color: "amber" },
    { initials: "RV", name: "Rohan Verma", kind: "Skin consultation", time: "10:30 AM", doctor: "Dr. Mira", status: "Confirmed", color: "green" },
  ];
  return (
    <div className="dashboard-window" aria-label="Illustrative clinic reception dashboard">
      <div className="dash-topbar"><div className="dash-brand"><span className="dash-logo"><HeartPulse size={14} /></span><b>Willow Clinic</b><span className="dash-divider" /> <span>Reception</span></div><div className="dash-date">Today, 12 Dec <ChevronDown size={13} /></div></div>
      <div className="dash-main">
        <div className="dash-heading"><div><span className="eyebrow">FRIDAY · 12 DECEMBER</span><h3>Your day, at a glance.</h3></div><button className="dash-add"><span>+</span> New appointment</button></div>
        <div className="stats-row">
          <div className="stat-card"><span className="stat-label">Today's appointments</span><b>18</b><small><span className="stat-green">+4</span> from yesterday</small><span className="stat-icon stat-teal"><CalendarDays size={17} /></span></div>
          <div className="stat-card"><span className="stat-label">Awaiting confirmation</span><b>03</b><small>Needs a quick follow-up</small><span className="stat-icon stat-yellow"><Clock3 size={17} /></span></div>
          <div className="stat-card"><span className="stat-label">Cancelled today</span><b>02</b><small>Waitlist offers sent</small><span className="stat-icon stat-coral"><Users size={17} /></span></div>
        </div>
        <div className="appointments-box">
          <div className="appointment-head"><div><b>Upcoming appointments</b><small>Next on your schedule</small></div><button className="view-all">View all <ArrowRight size={13} /></button></div>
          <div className="appointment-table-head"><span>PATIENT</span><span>TIME</span><span>DOCTOR</span><span>STATUS</span><span>ACTION</span></div>
          {rows.map((row) => <div className="appointment-row" key={row.name}><span className="patient-name"><span className="patient-avatar">{row.initials}</span><span><b>{row.name}</b><small>{row.kind}</small></span></span><span className="appointment-time">{row.time}</span><span className="doctor-name">{row.doctor}</span><span><i className={`status-dot ${row.color}`} />{row.status}</span><button className="remind-action"><Bell size={12} /> Remind</button></div>)}
        </div>
      </div>
      <div className="dash-caption"><span className="live-dot" /> A simple view for the whole front desk</div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <div className="announcement"><span className="announcement-pulse" /> For clinic owners who want fewer booking calls <a href={setupUrl} target="_blank" rel="noreferrer">See how it works <ArrowUpRight size={13} /></a></div>
      <header className="site-header">
        <a href="#home" className="brand" aria-label="ClinicFlow home"><BrandMark /><span>clinic<span className="brand-accent">flow</span></span></a>
        <nav className="desktop-nav" aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#benefits">Why clinics use it</a><a href="#dashboard">Reception dashboard</a></nav>
        <a href={setupUrl} className="header-cta" target="_blank" rel="noreferrer">DM “SETUP” <ArrowUpRight size={15} /></a>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-copy">
          <div className="eyebrow-pill"><span className="eyebrow-icon"><Sparkles size={13} /></span> SMARTER APPOINTMENTS, LESS ADMIN</div>
          <h1>Give every appointment a <em>better</em> way in.</h1>
          <p className="hero-lede">Patients book on WhatsApp. Your calendar stays in sync. Your front desk gets some breathing room.</p>
          <div className="hero-actions"><a href={setupUrl} className="button-primary" target="_blank" rel="noreferrer">Set it up for my clinic <ArrowUpRight size={17} /></a><a className="text-link" href="#how-it-works">See how it works <ArrowDown size={15} /></a></div>
          <div className="hero-proof"><div className="proof-avatars"><span>Dr</span><span>Cl</span><span>+</span></div><p><b>Built around your clinic</b><br />Your doctors, hours and booking rules.</p><span className="proof-divider" /><span className="proof-calendar"><CalendarCheck size={19} /></span><p><b>Calendar-aware</b><br />Only available times are offered.</p></div>
        </div>
        <div className="hero-visual"><div className="visual-orbit orbit-large" /><div className="visual-orbit orbit-small" /><PhonePreview /></div>
      </section>

      <section className="integration-strip" aria-label="Connected tools"><span className="integration-label">YOUR TOOLS, WORKING TOGETHER</span><div className="integration-items"><span><i className="tool-icon whatsapp-icon"><MessageCircle size={16} /></i>WhatsApp</span><span><i className="tool-icon calendar-icon"><CalendarDays size={16} /></i>Google Calendar</span><span><i className="tool-icon sheets-icon"><ClipboardList size={16} /></i>Google Sheets</span><span><i className="tool-icon ai-icon"><Sparkles size={16} /></i>Claude AI</span><span><i className="tool-icon n8n-icon"><Workflow size={16} /></i>n8n</span></div></section>

      <section className="benefits-section section-pad" id="benefits">
        <div className="section-intro"><span className="section-kicker"><span>01</span> A calmer clinic day</span><h2>Less time coordinating.<br /><em>More time caring.</em></h2><p>Appointments move through a clear process, from the first WhatsApp message to the reminder before a visit.</p></div>
        <div className="benefit-grid">{benefits.map(({ icon: Icon, number, title, text, tone }) => <article className="benefit-card" key={number}><div className={`benefit-icon ${tone}`}><Icon size={20} /></div><span className="benefit-number">{number}</span><h3>{title}</h3><p>{text}</p><span className="card-corner"><ArrowUpRight size={15} /></span></article>)}</div>
      </section>

      <section className="flow-section section-pad" id="how-it-works">
        <div className="flow-heading"><div><span className="section-kicker"><span>02</span> The patient journey</span><h2>From “Appointment”<br />to <em>confirmed.</em></h2></div><p>A simple WhatsApp conversation handles the routine steps. Your clinic stays in control of its doctors, hours and calendar.</p></div>
        <div className="flow-content"><div className="flow-steps">{steps.map((step) => <article className="flow-step" key={step.id}><span className="step-number">{step.id}</span><div className="step-copy"><h3>{step.title}</h3><p>{step.text}</p></div><span className="step-check"><Check size={14} /></span></article>)}</div><div className="calendar-card"><div className="calendar-card-top"><span className="calendar-title-icon"><CalendarDays size={17} /></span><span><b>Dr. Mira's calendar</b><small>Thursday, 12 December</small></span><span className="calendar-live"><i /> LIVE</span></div><div className="calendar-note"><span className="calendar-note-icon"><Sparkles size={15} /></span><span><b>3 times available</b><small>Only free slots are shared with the patient.</small></span></div><div className="time-slots"><span>10:00</span><span className="selected-time">10:30 <Check size={13} /></span><span>11:00</span><span>02:30</span></div><div className="calendar-confirm"><span><Check size={14} /> Added to Google Calendar</span><span>Booked</span></div><div className="calendar-card-foot"><ShieldCheck size={14} /> One appointment per available slot</div></div></div>
      </section>

      <section className="reminder-section section-pad">
        <div className="reminder-left"><span className="section-kicker light-kicker"><span>03</span> Before appointment day</span><h2>A reminder that makes it easy to <em>reply.</em></h2><p>Patients get a quick WhatsApp nudge a day before and again two hours before their visit.</p><div className="reminder-times"><span><Clock3 size={15} /> 1 day before</span><span><Clock3 size={15} /> 2 hours before</span></div></div>
        <div className="reminder-message"><div className="message-top"><span className="message-avatar"><HeartPulse size={15} /></span><span><b>Willow Family Clinic</b><small>Appointment reminder</small></span><span className="template-label">AUTO</span></div><div className="reminder-bubble"><p>Hi Maya, a quick reminder about your appointment with <b>Dr. Mira</b> tomorrow at <b>11:00 AM</b>.</p><p>See you then!</p><small>10:00 AM <CheckCheck size={13} /></small></div><div className="reply-actions"><button><Check size={13} /> Confirm</button><button><CalendarDays size={13} /> Reschedule</button><button><X size={13} /> Cancel</button></div><div className="reply-caption"><span className="reply-indicator" /> Quick replies keep the next step simple</div></div>
      </section>

      <section className="waitlist-section section-pad"><div className="waitlist-visual"><div className="waitlist-card"><div className="waitlist-card-header"><span className="waitlist-head-icon"><Users size={18} /></span><span><b>Doctor's waitlist</b><small>Dr. Mira · Thursday, 12 Dec</small></span><span className="waitlist-count">3 waiting</span></div><div className="wait-person"><span className="wait-person-avatar avatar-peach">NS</span><span><b>Nisha S.</b><small>Waiting since 9:14 AM</small></span><span className="wait-position">NEXT UP</span></div><div className="wait-person faded-person"><span className="wait-person-avatar avatar-lilac">AP</span><span><b>Arjun P.</b><small>Waiting since 9:28 AM</small></span><span className="wait-position">#2</span></div><div className="slot-opened"><span className="slot-open-icon"><CalendarCheck size={17} /></span><span><b>10:30 AM just opened</b><small>Cancellation · Dr. Mira</small></span><ArrowRight size={17} /></div><div className="offer-preview"><span className="offer-whatsapp"><MessageCircle size={15} /></span><span><b>Slot offer sent to Nisha</b><small>“Book this slot” · WhatsApp</small></span><Check size={15} className="offer-check" /></div></div><span className="waitlist-caption"><span className="caption-line" /> When a slot opens, the first in line hears about it.</span></div><div className="waitlist-copy"><span className="section-kicker"><span>04</span> A cancellation isn't a dead end</span><h2>Fill the gap before it <em>goes cold.</em></h2><p>If a patient cancels, their calendar event is removed. The first person on that doctor's waitlist for that date gets a WhatsApp offer to book the slot.</p><div className="waitlist-points"><span><Check size={14} /> The next patient is picked automatically</span><span><Check size={14} /> The offer is tied to the right doctor and date</span><span><Check size={14} /> Reception can see the status at a glance</span></div></div></section>

      <section className="dashboard-section section-pad" id="dashboard"><div className="dashboard-intro"><span className="section-kicker"><span>05</span> Reception, in one view</span><h2>Know what needs<br />your attention <em>today.</em></h2><p>See today's appointments, cancellations and patients who haven't confirmed. Send a reminder from the same screen.</p><a className="text-link" href={setupUrl} target="_blank" rel="noreferrer">Ask about your setup <ArrowUpRight size={15} /></a></div><DashboardPreview /></section>

      <section className="setup-section section-pad"><div className="setup-head"><span className="section-kicker"><span>06</span> Set up for your clinic</span><h2>Your booking flow should fit <em>your day.</em></h2><p>Connect your clinic's WhatsApp, calendars and appointment sheet. Set your doctors, working hours and slot length, then walk through the patient experience before going live.</p><a className="button-primary" href={setupUrl} target="_blank" rel="noreferrer">DM “SETUP” on Instagram <ArrowUpRight size={17} /></a></div><div className="setup-steps"><div className="setup-step"><span className="setup-step-number">A</span><span><b>Share your clinic basics</b><small>Doctors, hours and the way you book.</small></span></div><div className="setup-step"><span className="setup-step-number">B</span><span><b>Connect your tools</b><small>WhatsApp, Google Calendar and Sheets.</small></span></div><div className="setup-step"><span className="setup-step-number">C</span><span><b>Test the full flow</b><small>Try a booking, reminder and cancellation.</small></span></div><span className="setup-line" /></div></section>

      <section className="faq-section section-pad"><div className="faq-title"><span className="section-kicker"><span>FAQ</span> A few quick answers</span><h2>Good to <em>know.</em></h2></div><div className="faq-list"><details><summary>Does it replace our reception team?<ChevronDown size={17} /></summary><p>No. It handles routine booking steps and gives reception a dashboard to oversee the day. Your team remains available for patients who need personal help.</p></details><details><summary>How does it avoid double booking?<ChevronDown size={17} /></summary><p>Before offering a time, the workflow checks the selected doctor's Google Calendar and shares only free slots. A confirmed booking is added to that calendar.</p></details><details><summary>What if a patient wants to change their appointment?<ChevronDown size={17} /></summary><p>Reminder messages include Confirm, Reschedule and Cancel actions. A cancellation removes the calendar event and can trigger an offer to the next patient on the matching waitlist.</p></details><details><summary>What information does the booking chat ask for?<ChevronDown size={17} /></summary><p>The booking flow is designed to collect the patient's name, a brief description, doctor preference and date. It keeps the conversation focused on appointment booking.</p></details></div></section>

      <section className="final-cta"><div className="cta-decoration cta-decoration-one" /><div className="cta-decoration cta-decoration-two" /><div className="cta-content"><span className="cta-eyebrow"><Instagram size={14} /> MADE FOR BUSY CLINICS</span><h2>Want this running<br />in <em>your clinic?</em></h2><p>Tell us how your clinic books today. We'll map out the automation around your doctors and schedule.</p><a className="cta-button" href={setupUrl} target="_blank" rel="noreferrer"><Instagram size={17} /> DM “SETUP” to @itkartik.ai <ArrowUpRight size={17} /></a><span className="cta-note"><Check size={13} /> Starts with a conversation. No pressure.</span></div><div className="cta-art" aria-hidden="true"><div className="cta-ring ring-one" /><div className="cta-ring ring-two" /><div className="cta-icon"><HeartPulse size={43} /></div><span className="cta-float cta-calendar"><CalendarCheck size={18} /></span><span className="cta-float cta-message"><MessageCircle size={18} /></span><span className="cta-float cta-spark"><Sparkles size={16} /></span></div></section>

      <footer className="site-footer"><a href="#home" className="brand footer-brand"><BrandMark /><span>clinic<span className="brand-accent">flow</span></span></a><span className="footer-copy">Appointment automation for independent clinics.</span><a className="footer-link" href={setupUrl} target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13} /></a><span className="footer-bottom">© 2026 · Built for a smoother clinic day <span>WhatsApp · Google Calendar · Google Sheets · n8n</span></span></footer>
    </main>
  );
}
