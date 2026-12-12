import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CalendarDays, LogOut, Save, Stethoscope } from "lucide-react";

type AdminUser = { email: string };
type Appointment = {
  reference: string; patientName: string; phone: string; email: string | null;
  requestedDate: string; requestedTime: string; weekday: string; status: string;
  customService: string | null; notes: string | null; doctorPreference: string | null;
};
type Doctor = {
  id: number; slug: string; name: string; role: string; bio: string; qualifications: string | null;
  initials: string; visiting: boolean; profilePending: boolean; active: boolean; sortOrder: number;
};
type Service = { id: number; slug: string; name: string; description: string; active: boolean; sortOrder: number };
type Hours = { weekday: number; dayName: string; opensAt: string | null; closesAt: string | null; closed: boolean };
type Tab = "appointments" | "doctors" | "services" | "hours";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}

const emptyDoctor = { slug: "", name: "", role: "Occasional visiting doctor", bio: "", qualifications: "", initials: "", visiting: true, profilePending: true, active: true, sortOrder: 10 };
const emptyService = { slug: "", name: "", description: "", active: true, sortOrder: 0 };
const tabs: { id: Tab; label: string }[] = [
  { id: "appointments", label: "Appointment requests" },
  { id: "doctors", label: "Doctor profiles" },
  { id: "services", label: "Services" },
  { id: "hours", label: "Opening hours" },
];

export default function Admin() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [bootstrapAvailable, setBootstrapAvailable] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [bootstrapping, setBootstrapping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState<Tab>("appointments");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [hours, setHours] = useState<Hours[]>([]);
  const [newDoctor, setNewDoctor] = useState(emptyDoctor);
  const [newService, setNewService] = useState(emptyService);

  async function refreshData(activeTab: Tab = tab) {
    if (!admin) return;
    if (activeTab === "appointments") setAppointments((await api<{ appointments: Appointment[] }>("/api/admin/appointments")).appointments);
    if (activeTab === "doctors") setDoctors((await api<{ doctors: Doctor[] }>("/api/admin/doctors")).doctors);
    if (activeTab === "services") setServices((await api<{ services: Service[] }>("/api/admin/services")).services);
    if (activeTab === "hours") setHours((await api<{ hours: Hours[] }>("/api/admin/hours")).hours);
  }

  useEffect(() => {
    let alive = true;
    Promise.all([
      api<{ authenticated: boolean; email?: string }>("/api/admin/me").then(result => { if (alive && result.authenticated) setAdmin({ email: result.email ?? "" }); }).catch(() => undefined),
      api<{ configured: boolean; bootstrapAvailable: boolean }>("/api/admin/bootstrap-state").then(result => { if (alive) { setConfigured(result.configured); setBootstrapAvailable(result.bootstrapAvailable); } }).catch(() => { if (alive) setError("Backend is unavailable. Configure the database and migrations first."); }),
    ]);
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (admin) refreshData().catch(err => setError(err.message));
  }, [admin, tab]);

  async function authenticate(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = bootstrapping
        ? await api<{ email: string }>("/api/admin/bootstrap", { method: "POST", body: JSON.stringify({ email, password, token }) })
        : await api<{ email: string }>("/api/admin/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setAdmin({ email: result.email }); setConfigured(true); setBootstrapAvailable(false);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not sign in"); }
    finally { setBusy(false); }
  }

  async function logout() {
    await api("/api/admin/logout", { method: "POST", body: "{}" }).catch(() => undefined);
    setAdmin(null);
  }

  async function updateAppointment(reference: string, status: string) {
    setError(""); setMessage("");
    try {
      await api(`/api/admin/appointments/${encodeURIComponent(reference)}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setMessage("Request status updated."); await refreshData("appointments");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update request"); }
  }

  async function saveDoctor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const payload = { slug: String(data.get("slug")), name: String(data.get("name")), role: String(data.get("role")), bio: String(data.get("bio")), qualifications: String(data.get("qualifications") || "") || null, initials: String(data.get("initials")), visiting: data.get("visiting") === "on", profilePending: data.get("profilePending") === "on", active: true, sortOrder: Number(data.get("sortOrder") || 0) };
    try { await api("/api/admin/doctors", { method: "POST", body: JSON.stringify(payload) }); setNewDoctor(emptyDoctor); setMessage("Doctor profile added."); await refreshData("doctors"); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not add doctor"); }
  }

  async function patchDoctor(doctor: Doctor, patch: Partial<Doctor>) {
    try { await api(`/api/admin/doctors/${doctor.id}`, { method: "PATCH", body: JSON.stringify(patch) }); setMessage("Doctor profile saved."); await refreshData("doctors"); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not save profile"); }
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const payload = { slug: String(data.get("slug")), name: String(data.get("name")), description: String(data.get("description")), active: true, sortOrder: Number(data.get("sortOrder") || 0) };
    try { await api("/api/admin/services", { method: "POST", body: JSON.stringify(payload) }); setNewService(emptyService); setMessage("Service added."); await refreshData("services"); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not add service"); }
  }

  async function patchService(service: Service, patch: Partial<Service>) {
    try { await api(`/api/admin/services/${service.id}`, { method: "PATCH", body: JSON.stringify(patch) }); setMessage("Service saved."); await refreshData("services"); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not save service"); }
  }

  async function saveHours(day: Hours) {
    try { await api(`/api/admin/hours/${day.weekday}`, { method: "PUT", body: JSON.stringify({ closed: day.closed, opensAt: day.opensAt, closesAt: day.closesAt }) }); setMessage(`${day.dayName} hours saved.`); await refreshData("hours"); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not save hours"); }
  }

  return (
    <main className="admin-page">
      <header className="admin-header"><a href="/" className="admin-back"><ArrowLeft size={16} /> Clinic website</a><span><Stethoscope size={17} /> Khuroo Clinic Admin</span>{admin && <button onClick={logout} className="admin-logout"><LogOut size={15} /> Sign out</button>}</header>
      {!admin ? (
        <section className="admin-login-card">
          <span className="eyebrow"><i /> SECURE CLINIC MANAGEMENT</span>
          <h1>{bootstrapping ? "Set up clinic admin" : "Admin sign in"}</h1>
          <p>{bootstrapping ? "Create the first admin account. The one-time setup token is stored in Vercel, not in the browser." : configured ? "Sign in to manage appointment requests and clinic profiles." : "Check backend setup status before creating the clinic admin account."}</p>
          {!configured && bootstrapAvailable && <button className="admin-link-button" onClick={() => setBootstrapping(true)}>Create first admin account</button>}
          <form onSubmit={authenticate} className="admin-form">
            <label>Email<input type="email" autoComplete="username" value={email} onChange={event => setEmail(event.currentTarget.value)} required maxLength={254} /></label>
            <label>Password<input type="password" autoComplete={bootstrapping ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.currentTarget.value)} required minLength={bootstrapping ? 12 : 1} maxLength={200} /></label>
            {bootstrapping && <label>One-time setup token<input type="password" autoComplete="off" value={token} onChange={event => setToken(event.currentTarget.value)} required minLength={16} /></label>}
            {error && <p className="admin-error" role="alert">{error}</p>}
            <button className="appointment-submit" disabled={busy || (!configured && !bootstrapAvailable && !bootstrapping)}>{busy ? "Please wait…" : bootstrapping ? "Create admin account" : "Sign in"}</button>
          </form>
          {bootstrapping && <button className="admin-link-button" onClick={() => setBootstrapping(false)}>Back to sign in</button>}
          <small>Passwords are stored as salted scrypt hashes. Admin access is separate from the public appointment form.</small>
        </section>
      ) : (
        <section className="admin-workspace">
          <div className="admin-title-row"><div><span className="eyebrow"><i /> CLINIC MANAGEMENT</span><h1>Good day</h1><p>Signed in as {admin.email}. New requests remain pending until you review them.</p></div></div>
          <nav className="admin-tabs" aria-label="Admin sections">{tabs.map(item => <button key={item.id} className={tab === item.id ? "selected" : ""} onClick={() => { setTab(item.id); setError(""); setMessage(""); }}>{item.label}</button>)}</nav>
          {message && <p className="admin-success" role="status">{message}</p>}{error && <p className="admin-error" role="alert">{error}</p>}

          {tab === "appointments" && <div className="admin-list">{appointments.length === 0 ? <p className="admin-empty">No appointment requests have been received.</p> : appointments.map(item => <article className="admin-item" key={item.reference}><div className="admin-item-top"><div><span className={`admin-status status-${item.status}`}>{item.status}</span><h2>{item.patientName}</h2><p>{item.weekday}, {item.requestedDate} at {item.requestedTime} · {item.customService || item.doctorPreference || "Service request"}</p></div><select aria-label={`Update status for ${item.patientName}`} value={item.status} onChange={event => updateAppointment(item.reference, event.currentTarget.value)}>{["pending", "confirmed", "cancelled", "completed"].map(status => <option key={status}>{status}</option>)}</select></div><div className="admin-contact"><a href={`tel:${item.phone}`}>{item.phone}</a>{item.email && <a href={`mailto:${item.email}`}>{item.email}</a>}<span>Ref: {item.reference.slice(0, 8)}</span></div>{item.notes && <p className="admin-note">Note: {item.notes}</p>}</article>)}</div>}

          {tab === "doctors" && <div className="admin-list">{doctors.map(doctor => <article className="admin-item" key={doctor.id}><div className="admin-item-top"><div><h2>{doctor.name}</h2><p>{doctor.role}{doctor.profilePending ? " · Details pending confirmation" : ""}</p></div><label className="admin-checkbox"><input type="checkbox" checked={doctor.active} onChange={event => patchDoctor(doctor, { active: event.currentTarget.checked })} /> Published</label></div><div className="admin-edit-grid"><label>Public name<input defaultValue={doctor.name} onBlur={event => event.currentTarget.value !== doctor.name && patchDoctor(doctor, { name: event.currentTarget.value })} /></label><label>Role<input defaultValue={doctor.role} onBlur={event => event.currentTarget.value !== doctor.role && patchDoctor(doctor, { role: event.currentTarget.value })} /></label><label>Qualifications (confirmed only)<input defaultValue={doctor.qualifications ?? ""} onBlur={event => event.currentTarget.value !== (doctor.qualifications ?? "") && patchDoctor(doctor, { qualifications: event.currentTarget.value || null })} /></label><label>Sort order<input type="number" defaultValue={doctor.sortOrder} onBlur={event => Number(event.currentTarget.value) !== doctor.sortOrder && patchDoctor(doctor, { sortOrder: Number(event.currentTarget.value) })} /></label><label className="wide">Profile description<textarea defaultValue={doctor.bio} onBlur={event => event.currentTarget.value !== doctor.bio && patchDoctor(doctor, { bio: event.currentTarget.value })} /></label><label className="admin-checkbox"><input type="checkbox" checked={doctor.profilePending} onChange={event => patchDoctor(doctor, { profilePending: event.currentTarget.checked })} /> Details pending</label></div></article>)}
            <form className="admin-item admin-form" onSubmit={saveDoctor}><h2>Add a doctor profile</h2><div className="admin-edit-grid"><label>Name<input name="name" required maxLength={120} /></label><label>Role<input name="role" required maxLength={160} defaultValue={newDoctor.role} /></label><label>URL slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="doctor-name" /></label><label>Initials<input name="initials" required maxLength={12} /></label><label>Qualifications<input name="qualifications" maxLength={300} /></label><label>Sort order<input name="sortOrder" type="number" defaultValue={10} /></label><label className="wide">Profile description<textarea name="bio" required /></label><label className="admin-checkbox"><input name="visiting" type="checkbox" defaultChecked /> Visiting doctor</label><label className="admin-checkbox"><input name="profilePending" type="checkbox" defaultChecked /> Details pending confirmation</label></div><button className="appointment-submit"><Save size={15} /> Add profile</button></form>
          </div>}

          {tab === "services" && <div className="admin-list">{services.map(service => <article className="admin-item" key={service.id}><div className="admin-item-top"><h2>{service.name}</h2><label className="admin-checkbox"><input type="checkbox" checked={service.active} onChange={event => patchService(service, { active: event.currentTarget.checked })} /> Published</label></div><div className="admin-edit-grid"><label>Name<input defaultValue={service.name} onBlur={event => event.currentTarget.value !== service.name && patchService(service, { name: event.currentTarget.value })} /></label><label>Sort order<input type="number" defaultValue={service.sortOrder} onBlur={event => Number(event.currentTarget.value) !== service.sortOrder && patchService(service, { sortOrder: Number(event.currentTarget.value) })} /></label><label className="wide">Description<input defaultValue={service.description} onBlur={event => event.currentTarget.value !== service.description && patchService(service, { description: event.currentTarget.value })} /></label></div></article>)}<form className="admin-item admin-form" onSubmit={saveService}><h2>Add a service</h2><div className="admin-edit-grid"><label>URL slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label><label>Name<input name="name" required /></label><label className="wide">Description<input name="description" required /></label><label>Sort order<input name="sortOrder" type="number" defaultValue={10} /></label></div><button className="appointment-submit"><Save size={15} /> Add service</button></form></div>}

          {tab === "hours" && <div className="admin-hours">{hours.map(day => <div className="admin-hours-row" key={day.weekday}><b>{day.dayName}</b><label className="admin-checkbox"><input type="checkbox" checked={day.closed} onChange={event => setHours(current => current.map(row => row.weekday === day.weekday ? { ...row, closed: event.currentTarget.checked } : row))} /> Closed</label><label>Opens<input type="time" disabled={day.closed} value={day.opensAt ?? ""} onChange={event => setHours(current => current.map(row => row.weekday === day.weekday ? { ...row, opensAt: event.currentTarget.value } : row))} /></label><label>Closes<input type="time" disabled={day.closed} value={day.closesAt ?? ""} onChange={event => setHours(current => current.map(row => row.weekday === day.weekday ? { ...row, closesAt: event.currentTarget.value } : row))} /></label><button onClick={() => saveHours(day)}><Save size={14} /> Save</button></div>)}</div>}
        </section>
      )}
    </main>
  );
}
