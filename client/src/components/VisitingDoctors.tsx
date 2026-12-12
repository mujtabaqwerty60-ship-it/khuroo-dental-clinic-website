import { ArrowRight, Stethoscope } from "lucide-react";
import { doctorProfiles } from "../clinic-content";

export default function VisitingDoctors() {
  const visitingDoctors = doctorProfiles.filter(profile => profile.profilePending);

  return (
    <section className="visiting-doctors-section section-wrap" id="other-doctors">
      <div className="visiting-doctors-heading">
        <span className="eyebrow"><i /> OCCASIONAL VISITING DOCTORS</span>
        <h2>More doctors,<br />when they <em>visit.</em></h2>
        <p>Visiting doctors come to the clinic occasionally. Their qualifications, profiles, and schedules should be confirmed before being added.</p>
      </div>

      <div className="visiting-doctors-grid">
        {visitingDoctors.map(doctor => (
          <article className="visiting-doctor-card" key={doctor.id}>
            <span className="visiting-doctor-monogram" aria-hidden="true">{doctor.initials}</span>
            <div className="visiting-doctor-content">
              <span className="visiting-doctor-role"><Stethoscope size={13} /> {doctor.role}</span>
              <h3>{doctor.name}</h3>
              <p>{doctor.bio}</p>
              <span className="profile-pending"><ArrowRight size={12} /> Profile details pending</span>
            </div>
          </article>
        ))}
      </div>
      <p className="doctor-content-note">Edit these profiles in <code>client/src/clinic-content.ts</code>. Replace the example names and add confirmed details before using them as real profiles.</p>
    </section>
  );
}
