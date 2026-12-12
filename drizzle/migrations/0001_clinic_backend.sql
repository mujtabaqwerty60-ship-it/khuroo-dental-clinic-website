CREATE TABLE IF NOT EXISTS clinic_admins (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_signed_in_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS clinic_doctors (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  role VARCHAR(160) NOT NULL,
  bio TEXT NOT NULL,
  qualifications VARCHAR(300) NULL,
  initials VARCHAR(12) NOT NULL,
  visiting BOOLEAN NOT NULL DEFAULT FALSE,
  profile_pending BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clinic_services (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(140) NOT NULL,
  description VARCHAR(500) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clinic_hours (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  weekday INT NOT NULL UNIQUE,
  day_name VARCHAR(12) NOT NULL,
  opens_at VARCHAR(5) NULL,
  closes_at VARCHAR(5) NULL,
  closed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clinic_appointments (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(36) NOT NULL UNIQUE,
  patient_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(254) NULL,
  requested_date VARCHAR(10) NOT NULL,
  requested_time VARCHAR(5) NOT NULL,
  weekday VARCHAR(12) NOT NULL,
  service_id INT NULL,
  custom_service VARCHAR(180) NULL,
  doctor_id INT NULL,
  doctor_preference VARCHAR(180) NULL,
  notes VARCHAR(500) NULL,
  status ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX clinic_appointments_status_created_idx (status, created_at),
  INDEX clinic_appointments_date_idx (requested_date)
);

INSERT INTO clinic_doctors (slug,name,role,bio,qualifications,initials,visiting,profile_pending,active,sort_order)
VALUES
 ('sajid-khuroo','Dr. Sajid Khuroo','Clinic lead','Leads Khuroo Dental Clinic on Tehsil Road in Sopore.',NULL,'SK',FALSE,FALSE,TRUE,0),
 ('visiting-doctor-xyz','Dr. XYZ','Occasional visiting doctor','Profile details and qualifications are pending confirmation.',NULL,'XYZ',TRUE,TRUE,TRUE,10),
 ('visiting-doctor-abc','Dr. ABC','Occasional visiting doctor','Profile details and qualifications are pending confirmation.',NULL,'ABC',TRUE,TRUE,TRUE,20)
ON DUPLICATE KEY UPDATE slug=VALUES(slug);

INSERT INTO clinic_services (slug,name,description,active,sort_order)
VALUES
 ('general-dental-care','General dental check-up','Check-ups and care for everyday dental concerns.',TRUE,0),
 ('cosmetic-dentistry','Cosmetic dentistry','Options to improve the appearance of your smile.',TRUE,1),
 ('braces-alignment','Braces and alignment','Orthodontic consultations and treatment.',TRUE,2),
 ('dental-implants','Dental implants','Implant care and treatment planning.',TRUE,3),
 ('minor-oral-surgery','Minor oral surgery','Minor surgical procedures for oral health needs.',TRUE,4),
 ('other','Something else','Describe another dental concern for the clinic.',TRUE,5)
ON DUPLICATE KEY UPDATE slug=VALUES(slug);

INSERT INTO clinic_hours (weekday,day_name,opens_at,closes_at,closed)
VALUES
 (0,'Sunday','09:30','16:00',FALSE),
 (1,'Monday','10:00','19:30',FALSE),
 (2,'Tuesday','10:00','19:30',FALSE),
 (3,'Wednesday','10:00','19:00',FALSE),
 (4,'Thursday','10:00','12:30',FALSE),
 (5,'Friday',NULL,NULL,TRUE),
 (6,'Saturday','10:00','19:30',FALSE)
ON DUPLICATE KEY UPDATE weekday=VALUES(weekday);
