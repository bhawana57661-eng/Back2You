# Back2You — Smart Lost & Found Portal for JECRC University

> **Complete Technical & Project Report Reference**
> **Course / Context:** DDAL Assignment 5 · B.Tech CSE Prototype, JECRC University, Jaipur
> **Live Portal:** https://back2you-seven.vercel.app/
> **GitHub Repository:** https://github.com/bhawna57661-eng/Back2You

---

## 1. Team & Roles

| Name | Roll Number | Role & Responsibilities |
| :--- | :--- | :--- |
| **Bhawana** | `26BCON2067` | Team Leader — System Architecture, AI Matching Engine, Cloud & Chatbot Integration |
| **Madhukar Raj** | `26BCON2022` | Campus Data Modeling & DSW Verification Workflow |
| **Rajeev Sasmal** | `26BCON2786` | UI/UX Design, Responsive Frontend & Testing |

---

## 2. Project Idea & Problem Statement

### The Problem
On large university campuses like **JECRC University, Jaipur**, lost and found items (ID cards, scientific calculators, earbuds, water bottles, chargers, notebooks) are typically reported through fragmented, unstructured channels such as student WhatsApp groups or physical notice boards. This creates three major issues:
1. **Information Overload & Lost Signals:** Messages get buried quickly in group chats, making it hard to match a found item with an older lost report.
2. **Privacy & Harassment Risks:** Sharing personal phone numbers or email addresses publicly exposes students to spam or misuse.
3. **Unverified Handovers:** Anyone can claim a found item without proper verification against official university records.

### The Solution — Back2You
**Back2You** is a **privacy-first, AI-assisted Lost & Found web portal** designed for JECRC University and governed by the **Department of Student Welfare (DSW)**.
- Students can browse, search, filter, and report lost or found items across **8 campus zones** in seconds.
- A built-in **Client-Side AI Smart-Matching Engine** automatically pairs Lost and Found reports using weighted category, campus-zone, synonym, and brand/model signals.
- **Zero Public Contact Exposure:** Student phone numbers are never collected, notification emails are kept private, and Roll Numbers (`e.g. 26BCON2067`) are masked publicly and used only by DSW staff to verify ownership before handover.
- **24/7 AI Assistant (Botpress):** An embedded webchat assistant trained on Back2You's knowledge base and live portal helps students navigate reporting, claims, and DSW handover rules.
- **Automated Cloud Sync & Email Alerts (Zero-Cost Free Tier):** Every event (new report, AI match, claim submission, DSW approval/rejection, status update) syncs automatically to Google Sheets via a zero-OAuth Google Form bridge and triggers real-time Gmail alerts via Zapier.

---

## 3. System Architecture & Data Flow

```
+-------------------------------------------------------------------------+
|                        FRONTEND (Vercel Static Hosting)                 |
|  https://back2you-seven.vercel.app/  (index.html + Tailwind + VanillaJS)|
|                                                                         |
|  +------------------+   +--------------------+   +-------------------+  |
|  | Student Portal   |   | Client-Side AI     |   | DSW Admin Mode    |  |
|  | - Browse/Filter  |   | Matching Engine    |   | - Review Claims   |  |
|  | - Report Lost/   |   | - Category (35%)   |   | - Approve/Reject  |  |
|  |   Found Form     |   | - Zone (25%)       |   | - Update Status   |  |
|  | - Submit Claim   |   | - Keywords/Brand   |   | - CSV Export      |  |
|  +--------+---------+   |   Overlap (40%)    |   +---------+---------+  |
|           |             +---------+----------+             |            |
|           +-----------------------+------------------------+            |
|                                   |                                     |
|                 +-----------------+-----------------+                   |
|                 v                                   v                   |
|   +---------------------------+       +---------------------------+     |
|   | Browser localStorage      |       | Botpress Cloud Webchat v3 |     |
|   | - back2you_jecrc_v2       |       | - Back2You Assistant      |     |
|   | - back2you_jecrc_theme_v2 |       | - Custom Knowledge Base   |     |
|   | - back2you_cloud_sync_url |       | - Live Site Crawler       |     |
|   +---------------------------+       +---------------------------+     |
+-----------------------------------+-------------------------------------+
                                    |
                                    | HTTP POST (mode: 'no-cors',
                                    | application/x-www-form-urlencoded)
                                    v
+-------------------------------------------------------------------------+
|                    ZERO-OAUTH CLOUD BRIDGE (Google)                     |
|                                                                         |
|  Google Form ("Back2You Cloud Bridge")                                  |
|  -> Automatically appends 11 structured fields to:                      |
|  Google Sheet ("Back2You_Cloud_Sync" -> "Form Responses 1" tab)         |
+-----------------------------------+-------------------------------------+
                                    |
                                    | Trigger: New Spreadsheet Row
                                    v
+-------------------------------------------------------------------------+
|                AUTOMATION LAYER (Zapier Free Tier)                      |
|                                                                         |
|  Zap: "Back2You Cloud Alerts" (2-step Zap, 100% Free Tier)              |
|  1. Trigger: Google Sheets -> New Spreadsheet Row                       |
|  2. Action:  Gmail -> Send Email to DSW / Admin (bhawana57661@gmail.com)|
+-------------------------------------------------------------------------+
```

---

## 4. Core Features & Working Mechanism

### 4.1 Campus Zones & Item Lifecycle
The portal models **8 JECRC University Campus Zones** (`CAMPUS_ZONES` in `index.html`):
- `Central Library`
- `Engineering Block`
- `Science Block`
- `Nescafé / Food Court`
- `Auditorium`
- `Admin Block`
- `Hostels (BH/GH)`
- `Sports Complex`

Every reported item progresses through a **5-stage status pipeline** (`STATUS_LIST`):
1. `Submitted` — Initial report logged by student.
2. `Under Review` — Inspected by DSW Helpdesk.
3. `AI Matched` — Automatically flagged when a high-confidence Lost/Found pair is detected.
4. `Ready for Handover` — Ownership claim approved by DSW; waiting for pickup at Admin Block.
5. `Reunited` — Item returned to its verified owner.

### 4.2 Client-Side AI Smart-Matching Engine (`computePairMatch` & `runAiMatchingEngine`)
Whenever reports are loaded or a new report is submitted, the client-side AI engine pairs all active (`status !== 'Reunited'`) **Lost** and **Found** items and computes a compatibility score capped at **98%**:

| Signal | Max Weight | How It Works |
| :--- | :---: | :--- |
| **1. Exact Category Match** | **35 pts** | Awards `+35` if both items share the same category (e.g., Electronics, Accessories, Books, ID Cards). |
| **2. JECRC Campus Zone Proximity** | **25 pts** | Awards `+25` if both items were lost and found in the same campus block. |
| **3. Semantic Keyword, Model & Brand Overlap** | **40 pts** | Tokenizes `title + desc + room`, strips campus stopwords (`jecrc`, `block`, `dsw`, `floor`, etc.), normalizes synonyms (`SYNONYM_MAP`, e.g., `flask -> bottle`, `calc -> calculator`, `earbuds -> airpods`, `typec -> usbc`), computes overlap ratio + Jaccard bonus (up to 34 pts), and adds a `+8` bonus for matching known brands/models (`BRAND_TOKENS` such as `casio`, `fx-991ex`, `milton`, `apple`, `airpods`, `boat`, etc., capped at 40 pts). |

- **Match Threshold:** Pairs with `score >= 58` are surfaced in the **AI Radar** and ranked greedily from highest to lowest confidence, with transparent explainable signal badges (`Exact Category Match`, `Same JECRC Campus Block`, `Brand & Keyword Overlap`).

### 4.3 Privacy-First Ownership Verification & DSW Admin Mode
- **Public View:** Displays item title, category, zone, masked Roll Number, and status — **never** exposes phone numbers or personal email addresses (`#fEmail` and `#cEmail` are strictly private for notifications).
- **Claim Submission (`Claim Modal`):** A student claiming a Found item must submit their Name, Roll Number, and **secret identifying proof** (e.g., sticker details, lockscreen wallpaper, specific scratches) sent privately to DSW.
- **DSW Admin Mode:** Accessible from the navigation bar (`DSW Admin` toggle), enabling staff to:
  - Review incoming claims with secret verification details.
  - **Approve** (transitions item to `Ready for Handover`) or **Reject** claims.
  - Manually update item statuses across the 5-stage lifecycle.
  - Export all campus records as a **CSV report**.
  - Manage and test the **Zapier & Google Sheets Cloud Sync** endpoint.

### 4.4 Botpress AI Chatbot (`Back2You Assistant`)
- Embedded directly in `index.html` via Botpress Webchat v3.7 (`inject.js` + custom bot config script) with theme accent `#DC2626` matching JECRC's branding.
- Trained on two indexed sources in Botpress Studio:
  1. Custom project knowledge base (`back2you-knowledge-base.txt`) covering portal usage, DSW verification rules, privacy guarantees, and team credits.
  2. Live website crawler indexing `https://back2you-seven.vercel.app/`.

### 4.5 Zero-OAuth Cloud Sync & Zapier Gmail Alerts
To stay **100% on the Zapier Free Tier** (2-step Zaps, 100 tasks/month, no paid Webhooks by Zapier) and avoid browser OAuth popup issues with Google Apps Script:
1. `syncToCloudSheet(eventType, payload)` in `index.html` sends an `application/x-www-form-urlencoded` `POST` request (`mode: 'no-cors'`) with `FORM_ENTRY_MAP` (`entry.XXXX` field IDs) to the published Google Form `formResponse` URL.
2. Events synced automatically:
   - `NEW_REPORT`
   - `AI_MATCH_DETECTED`
   - `CLAIM_SUBMITTED`
   - `CLAIM_APPROVED` / `CLAIM_REJECTED`
   - `STATUS_UPDATED`
   - `TEST_PING`
3. Google Forms appends each event as a structured row (Timestamp + 11 columns) into `Back2You_Cloud_Sync` (`Form Responses 1`).
4. The published Zapier 2-step Zap (**Back2You Cloud Alerts**) triggers on **Google Sheets → New Spreadsheet Row** and runs **Gmail → Send Email** to deliver formatted email notifications.

---

## 5. Tools, Technologies & Platforms Used

| Layer | Tool / Service | Purpose |
| :--- | :--- | :--- |
| **Frontend** | HTML5, Tailwind CSS (CDN), Vanilla JavaScript | Single-file responsive web application (`index.html`), dark/light theme, state persistence via `localStorage` |
| **AI Matching** | Custom JavaScript NLP Engine (`computePairMatch`) | Client-side weighted scoring (Category + Zone + Synonym/Brand tokenization) |
| **AI Chatbot** | **Botpress Cloud** (Studio + Webchat v3.7) | 24/7 conversational assistant with indexed Knowledge Base & live site scraping |
| **Cloud Bridge** | **Google Forms** + **Google Sheets** (`Back2You_Cloud_Sync`) | Zero-OAuth public ingestion endpoint (`formResponse`) feeding structured rows into Sheets |
| **Email Automation** | **Zapier (Free Tier)** + **Gmail** | 2-step Zap (`New Spreadsheet Row` → `Send Email`) for instant alert notifications |
| **Version Control** | **Git** (`MinGit`) + **GitHub CLI** (`gh`) | Source management at `bhawna57661-eng/Back2You` (`main` branch) |
| **Hosting & CI/CD** | **Vercel** | Automatic production deployments on every `git push` to `main` |

---

## 6. Repository Structure

| File | Description |
| :--- | :--- |
| `index.html` | Complete Back2You portal (UI, Student & DSW Admin views, AI Matching Engine, Botpress Webchat embed, Google Form Cloud Sync) |
| `google-apps-script.gs` | Reference Google Apps Script Web App bridge (kept as an alternative backend option) |
| `README.md` | Repository overview |
| `.gitignore` | Git ignore rules |
| `PROJECT_REPORT.md` | Complete project documentation and system design reference |

---

## 7. Key Endpoints & Identifiers (Reference)

- **Live Website:** `https://back2you-seven.vercel.app/`
- **GitHub Repo:** `https://github.com/bhawna57661-eng/Back2You`
- **Google Sheet (`Back2You_Cloud_Sync`):** `https://docs.google.com/spreadsheets/d/18xNSHuSVeN4W2vSzJMkFMqUvrFgFPNCCpF1sFCQvP-c/edit`
- **Google Form Bridge (`Back2You Cloud Bridge`):** `https://docs.google.com/forms/d/e/1FAIpQLSfRRkISzja1N6f6RKIlFBPk8L6-j5v_8erHLktxb2milSQJ9g/viewform`
- **Zapier Automation (`Back2You Cloud Alerts`):** `https://zapier.com/editor/388131876/published/388131877/sample`
- **Botpress Bot ID:** `c3d00268-9e19-4662-af36-2f83d3f86a93`

---

## 8. Future Enhancements

1. **Multi-User Database (Supabase / Firebase):** Replace `localStorage` with a shared real-time database so reports sync across all students' devices simultaneously.
2. **JECRC University SSO / Email OTP:** Verify `@jecrcu.edu.in` student identities automatically during login.
3. **Image Upload & Visual AI Matching:** Allow students to attach item photos and match visually using multimodal embeddings.
4. **QR-Coded DSW Receipts:** Generate printable/scannable handover slips for Admin Block verification.
