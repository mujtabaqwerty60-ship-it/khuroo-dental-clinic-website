export type ClinicHoursEntry = {
  day: string;
  label: string;
  open: number | null;
  close: number | null;
};

// Keep this schedule aligned with the public opening-hours section.
export const openingHours: ClinicHoursEntry[] = [
  { day: "Monday", label: "10:00 AM – 7:30 PM", open: 600, close: 1170 },
  { day: "Tuesday", label: "10:00 AM – 7:30 PM", open: 600, close: 1170 },
  { day: "Wednesday", label: "10:00 AM – 7:00 PM", open: 600, close: 1140 },
  { day: "Thursday", label: "10:00 AM – 12:30 PM", open: 600, close: 750 },
  { day: "Friday", label: "Closed", open: null, close: null },
  { day: "Saturday", label: "10:00 AM – 7:30 PM", open: 600, close: 1170 },
  { day: "Sunday", label: "9:30 AM – 4:00 PM", open: 570, close: 960 },
];

export type DoctorProfile = {
  id: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  profilePending: boolean;
};

// This source file is the editable frontend content until a clinic admin backend exists.
// Dr. XYZ and Dr. ABC are the example names requested; replace them with confirmed details.
export const doctorProfiles: DoctorProfile[] = [
  {
    id: "sajid-khuroo",
    name: "Dr. Sajid Khuroo",
    role: "Clinic lead",
    bio: "Leads Khuroo Dental Clinic on Tehsil Road in Sopore.",
    initials: "SK",
    profilePending: false,
  },
  {
    id: "visiting-doctor-xyz",
    name: "Dr. XYZ",
    role: "Occasional visiting doctor",
    bio: "Profile details and qualifications are pending confirmation.",
    initials: "XYZ",
    profilePending: true,
  },
  {
    id: "visiting-doctor-abc",
    name: "Dr. ABC",
    role: "Occasional visiting doctor",
    bio: "Profile details and qualifications are pending confirmation.",
    initials: "ABC",
    profilePending: true,
  },
];

export const appointmentServices = [
  "General dental check-up",
  "Cosmetic dentistry",
  "Braces and alignment",
  "Dental implants",
  "Minor oral surgery",
  "Other",
] as const;
