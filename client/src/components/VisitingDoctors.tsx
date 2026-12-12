import { useEffect, useState } from "react";
import { ArrowRight, Stethoscope } from "lucide-react";
import { doctorProfiles as fallbackProfiles, type DoctorProfile } from "../clinic-content";

type PublicDoctor = DoctorProfile & { id: number; visiting: boolean; qualifications?: string | null };

export default function VisitingDoctors() {
  const [profiles, setProfiles] = useState<DoctorProfile[]>(fallbackProfiles);

  useEffect(() => {
    let alive = true;
    fetch("/api/clinic", { credentials: "same-origin" })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Clinic API unavailable")))
      .then((data: { doctors?: PublicDoctor[] }) => {
        if (alive && Array.isArray(data.doctors)) {
          setProfiles(data.doctors.map(doctor => ({ id: String(doctor.id), name: doctor.name, role: doctor.role, bio: doctor.bio, initials: doctor.initials, profilePending: doctor.profilePending })));
        }
      }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  const visitingDoctors = profiles.filter(profile => profile.profilePending || profile.id.startsWith("visiting-"));

  return (
    <section className="visiting-doctors-section section-wrap" id="other-doctors">
      <div className="visiting-doctors-heading">
        <span className="eyebrow"><i /> OCCASIONAL VISITING DOCTORS</span>
        <h2>More doctors,<br />when they <em>visit.</em></h2>
        <p>Visiting doctors come to the clinic occasionally. Profiles and qualifications should be confirmed by the clinic.</p>
      </div>
      <div className="visiting-doctors-grid">
        {visitingDoctors.map(doctor => (
          <article className="visiting-doctor-card" key={doctor.id}>
            <span className="visiting-doctor-monogram" aria-hidden="true">{doctor.initials}</span>
            <div className="visiting-doctor-content">
              <span className="visiting-doctor-role"><Stethoscope size={13} /> {doctor.role}</span>
              <h3>{doctor.name}</h3>
              <p>{doctor.bio}</p>
              {doctor.profilePending && <span className="profile-pending"><ArrowRight size={12} /> Profile details pending</span>}
            </div>
          </article>
        ))}
      </div>
      <p className="doctor-content-note">Clinic staff can edit published doctor profiles in the secure <a href="/admin">clinic admin</a> area.</p>
    </section>
  );
}
