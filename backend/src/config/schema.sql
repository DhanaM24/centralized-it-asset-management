-- ============================================================
-- ETFB – Centralized IT Asset Management System
-- Database Schema + Seed Data
-- ============================================================

-- Enable UUID extension (optional)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Drop tables (safe re-run) ──────────────────────────────
DROP TABLE IF EXISTS notifications  CASCADE;
DROP TABLE IF EXISTS inspections    CASCADE;
DROP TABLE IF EXISTS repairs        CASCADE;
DROP TABLE IF EXISTS issues         CASCADE;
DROP TABLE IF EXISTS assets         CASCADE;
DROP TABLE IF EXISTS users          CASCADE;
DROP TABLE IF EXISTS sections       CASCADE;
DROP TABLE IF EXISTS divisions      CASCADE;
DROP TABLE IF EXISTS branches       CASCADE;
DROP TABLE IF EXISTS organizations  CASCADE;

-- ── Organizations ──────────────────────────────────────────
CREATE TABLE organizations (
    organization_id   SERIAL PRIMARY KEY,
    organization_name VARCHAR(150) NOT NULL UNIQUE,
    created_at        TIMESTAMP DEFAULT NOW()
);

-- ── Branches ───────────────────────────────────────────────
CREATE TABLE branches (
    branch_id       SERIAL PRIMARY KEY,
    organization_id INTEGER NOT NULL REFERENCES organizations(organization_id) ON DELETE CASCADE,
    branch_name     VARCHAR(150) NOT NULL,
    branch_code     VARCHAR(20)  NOT NULL UNIQUE,
    district        VARCHAR(100),
    address         TEXT,
    contact_number  VARCHAR(20),
    branch_type     VARCHAR(50)  CHECK (branch_type IN ('Head Office', 'Branch')) DEFAULT 'Branch',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ── Divisions (Level 3) ────────────────────────────────────
CREATE TABLE divisions (
    division_id   SERIAL PRIMARY KEY,
    branch_id     INTEGER NOT NULL REFERENCES branches(branch_id) ON DELETE CASCADE,
    division_name VARCHAR(150) NOT NULL,
    address       TEXT,
    created_at    TIMESTAMP DEFAULT NOW(),
    UNIQUE (branch_id, division_name)
);

-- ── Sections (Level 4) ─────────────────────────────────────
CREATE TABLE sections (
    section_id    SERIAL PRIMARY KEY,
    division_id   INTEGER NOT NULL REFERENCES divisions(division_id) ON DELETE CASCADE,
    section_name  VARCHAR(150) NOT NULL,
    address       TEXT,
    created_at    TIMESTAMP DEFAULT NOW(),
    UNIQUE (division_id, section_name)
);

-- ── Users ──────────────────────────────────────────────────
CREATE TABLE users (
    user_id       SERIAL PRIMARY KEY,
    branch_id     INTEGER REFERENCES branches(branch_id) ON DELETE SET NULL,
    division_id   INTEGER REFERENCES divisions(division_id) ON DELETE SET NULL,
    section_id    INTEGER REFERENCES sections(section_id) ON DELETE SET NULL,
    full_name     VARCHAR(150) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(50) CHECK (role IN ('Admin', 'IT Staff', 'Branch User')) DEFAULT 'Branch User',
    is_active     BOOLEAN DEFAULT TRUE,
    created_at    TIMESTAMP DEFAULT NOW()
);

-- ── Assets ─────────────────────────────────────────────────
CREATE TABLE assets (
    asset_id       SERIAL PRIMARY KEY,
    branch_id      INTEGER NOT NULL REFERENCES branches(branch_id) ON DELETE CASCADE,
    division_id    INTEGER REFERENCES divisions(division_id) ON DELETE SET NULL,
    section_id     INTEGER REFERENCES sections(section_id) ON DELETE SET NULL,
    asset_name     VARCHAR(150) NOT NULL,
    asset_type     VARCHAR(100) CHECK (asset_type IN ('Desktop','Laptop','Printer','Monitor','Switch','Router','UPS','Other')),
    serial_number  VARCHAR(100) UNIQUE,
    brand          VARCHAR(100),
    model          VARCHAR(100),
    purchase_date  DATE,
    warranty_until DATE,
    status         VARCHAR(50) CHECK (status IN ('Active','Under Repair','Retired')) DEFAULT 'Active',
    notes          TEXT,
    created_at     TIMESTAMP DEFAULT NOW()
);

-- ── Issues ─────────────────────────────────────────────────
CREATE TABLE issues (
    issue_id        SERIAL PRIMARY KEY,
    asset_id        INTEGER REFERENCES assets(asset_id) ON DELETE SET NULL,
    branch_id       INTEGER NOT NULL REFERENCES branches(branch_id),
    reported_by     INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    issue_title     VARCHAR(200) NOT NULL,
    description     TEXT,
    priority        VARCHAR(20) CHECK (priority IN ('Low','Medium','High')) DEFAULT 'Medium',
    status          VARCHAR(50) CHECK (status IN ('Submitted','Inspected','In Progress','Resolved','Closed')) DEFAULT 'Submitted',
    reported_at     TIMESTAMP DEFAULT NOW(),
    resolved_at     TIMESTAMP
);

-- ── Inspections ────────────────────────────────────────────
CREATE TABLE inspections (
    inspection_id   SERIAL PRIMARY KEY,
    issue_id        INTEGER NOT NULL REFERENCES issues(issue_id) ON DELETE CASCADE,
    inspected_by    INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    findings        TEXT NOT NULL,
    repair_required BOOLEAN DEFAULT TRUE,
    inspected_at    TIMESTAMP DEFAULT NOW()
);

-- ── Repairs ────────────────────────────────────────────────
CREATE TABLE repairs (
    repair_id       SERIAL PRIMARY KEY,
    issue_id        INTEGER NOT NULL REFERENCES issues(issue_id) ON DELETE CASCADE,
    assigned_to     INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    repair_notes    TEXT,
    cost            NUMERIC(10,2),
    scheduled_date  DATE,
    completed_date  DATE,
    status          VARCHAR(50) CHECK (status IN ('Scheduled','In Progress','Completed','Cancelled')) DEFAULT 'Scheduled',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ── Notifications ──────────────────────────────────────────
CREATE TABLE notifications (
    notification_id   SERIAL PRIMARY KEY,
    user_id           INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title             VARCHAR(200) NOT NULL,
    message           TEXT,
    type              VARCHAR(50) CHECK (type IN ('issue','inspection','repair','status')) DEFAULT 'issue',
    related_issue_id  INTEGER REFERENCES issues(issue_id) ON DELETE CASCADE,
    is_read           BOOLEAN DEFAULT FALSE,
    created_at        TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- ── Organization ───────────────────────────────────────────
INSERT INTO organizations (organization_name) VALUES
  ('Employees'' Trust Fund Board (ETFB)');

-- ── Branches (all 20 ETFB locations) ──────────────────────
INSERT INTO branches
  (organization_id, branch_name, branch_code, district, branch_type)
VALUES
  (1, 'Head Office – Narahenpita', 'ETFB-HO',  'Colombo',      'Head Office'),
  (1, 'Colombo 1–7',               'ETFB-C17', 'Colombo',      'Branch'),
  (1, 'Colombo 8–15',              'ETFB-C815','Colombo',      'Branch'),
  (1, 'Colombo District',          'ETFB-CDO', 'Colombo',      'Branch'),
  (1, 'Gampaha',                   'ETFB-GAM', 'Gampaha',      'Branch'),
  (1, 'Kalutara',                  'ETFB-KAL', 'Kalutara',     'Branch'),
  (1, 'Galle',                     'ETFB-GAL', 'Galle',        'Branch'),
  (1, 'Matara',                    'ETFB-MAT', 'Matara',       'Branch'),
  (1, 'Hambantota',                'ETFB-HAM', 'Hambantota',   'Branch'),
  (1, 'Kandy',                     'ETFB-KAN', 'Kandy',        'Branch'),
  (1, 'Kurunegala',                'ETFB-KUR', 'Kurunegala',   'Branch'),
  (1, 'Anuradhapura',              'ETFB-ANU', 'Anuradhapura', 'Branch'),
  (1, 'Kegalle',                   'ETFB-KEG', 'Kegalle',      'Branch'),
  (1, 'Ratnapura',                 'ETFB-RAT', 'Ratnapura',    'Branch'),
  (1, 'Badulla',                   'ETFB-BAD', 'Badulla',      'Branch'),
  (1, 'Nuwara Eliya',              'ETFB-NUW', 'Nuwara Eliya', 'Branch'),
  (1, 'Jaffna',                    'ETFB-JAF', 'Jaffna',       'Branch'),
  (1, 'Vavuniya',                  'ETFB-VAV', 'Vavuniya',     'Branch'),
  (1, 'Trincomalee',               'ETFB-TRI', 'Trincomalee',  'Branch'),
  (1, 'Ampara',                    'ETFB-AMP', 'Ampara',       'Branch');

-- ── Sample Divisions (Level 3) ───────────────────────────────────────
INSERT INTO divisions (branch_id, division_name, address) VALUES
  (1, 'IT Division', 'Head Office – Narahenpita'),
  (1, 'HR Division', 'Head Office – Narahenpita'),
  (7, 'Galle Office', 'Galle'),
  (20, 'Ampara Office', 'Ampara');

-- ── Sample Sections (Level 4) ────────────────────────────────────────
INSERT INTO sections (division_id, section_name, address) VALUES
  (1, 'Hardware', 'IT Division, Head Office'),
  (1, 'Procurement Section', 'IT Division, Head Office'),
  (1, 'Small Category', 'IT Division, Head Office'),
  (1, 'Large', 'IT Division, Head Office');

-- ── Sample admin user (password: Admin@1234) ─────────────────────────
INSERT INTO users (branch_id, division_id, section_id, full_name, email, password_hash, role) VALUES
  (1, 1, 1, 'System Administrator', 'admin@etfb.lk', '$2b$10$Q7E95V3J3clPrywktfzNq.Bc00Q0zMFUxLL66gIVYY./I5xS7khiy', 'Admin');

