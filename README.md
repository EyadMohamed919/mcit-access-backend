# MCIT Project Tracking System

A hybrid Windows desktop and local network (LAN) web application built for the Ministry of Communications and Information Technology (MCIT) to streamline project tracking, beneficiary reporting, and operational monitoring.

---

## 1. System Overview & Architecture

The MCIT Project Tracking System (`MCIT-Dashboard.exe`) utilizes a dual-tier execution profile:

- **Host Desktop Execution:** Packaged as an Electron Windows desktop binary (`MCIT-Dashboard.exe`) providing direct window management and integrated system hooks.
- **Internal Application Framework:** Built on a Node.js runtime hosting an Express server structured around the Model-View-Controller (MVC) architectural pattern, rendering views via Embedded JavaScript (EJS) templates.
- **Concurrent LAN Web Server:** Upon launch, the embedded Node.js server binds to TCP port `8080`. This enables the host machine to serve both its native desktop window and concurrent browser sessions across the Local Area Network (LAN) without requiring client-side software installation.

---

## 2. System Requirements & Prerequisites

Ensure the host machine meets the following specifications before deployment:

| Component | Requirement Specification | Notes |
| :--- | :--- | :--- |
| **Operating System** | Windows 10, Windows 11, or Windows Server (**64-bit Only**) | 32-bit (`x86`) architectures are strictly unsupported. |
| **Database Engine** | Microsoft Access Database Engine 64-bit (`Microsoft.ACE.OLEDB.12.0`) | Connects to `.accdb` or `.mdb` files (default: `dashboard-DevelopmentProjects_Data.accdb`). |
| **C++ Runtime** | Microsoft Visual C++ Redistributable 2015–2022 (`x64`) | Required for compiled Node.js native dependencies. |
| **Network Configuration** | Local Area Network (LAN) / Intranet | Inbound TCP Port `8080` must be permitted through the host firewall. |
| **Client Devices** | Any Modern Web Browser (Edge, Chrome, Firefox, Safari) | No client-side installations or runtimes required. |

> **Note:** Both the Visual C++ Redistributable (`x64`) and the Microsoft Access Database Engine 64-bit runtime are bundled directly into the official `MCIT_Dashboard_Setup.exe` installer package and installed silently in the background.

---

## 3. Database Schema & File System Permissions

The application connects to an external Microsoft Access database and relies on exact table names, column names, and data types.

### Primary Authentication & Role-Mapping Tables

#### Table: `users`
Controls authentication credentials and system-wide read/write privileges.

| Column Name | Data Type | Key Attribute | Description / System Behavior |
| :--- | :--- | :--- | :--- |
| `ID` | AutoNumber | Primary Key | Unique internal identifier for the user profile. |
| `username` | Short Text | Indexed (Unique) | Account username entered on the login page. |
| `password` | Short Text | Normal | Plain-text or hashed authentication string. |
| `admin` | Yes/No (Boolean) | Normal | Determines administrative vs. restricted UI privileges. |

- **Admin Mode (`admin = True` / Checked / `-1`):** Full operational privileges. Enables record creation (`+ إضافة ...`), unrestricted editing in input fields (`تعديل`), and record deletion (`حذف`).
- **Standard Mode (`admin = False` / Unchecked / `0`):** Restricted view-only capacity. Freeform input fields are disabled/locked, mutation buttons are hidden, and interaction is limited to dropdown filters and viewing records.

#### Table: `user_proj`
Enforces project-level access control by mapping users to their authorized projects.

| Column Name | Data Type | Key Attribute | Description |
| :--- | :--- | :--- | :--- |
| `ID` | AutoNumber | Primary Key | Unique mapping identifier. |
| `user_id` | Number (Long Int) | Foreign Key | References `users.ID`. |
| `pr_id` | Number (Long Int) | Foreign Key | References `Projects.pr_ID`, filtering available projects in the Settings dropdown. |

### Core Project & Lookup Tables
- **`Projects`:** Project metadata, strategic objectives, start/end dates, and overall status.
- **`Events`:** Operational event registries, dates, descriptions, beneficiary counts (male/female), governorate mapping, and age group references.
- **`Training_Programs`:** Curriculums, syllabi, and accredited training hours.
- **`Trainees`:** Participant records, gender breakdowns, governorate distribution, and completion statuses.
- **`Outputs` & `Products`:** Operational milestones and tangible/digital deliverables linked to projects.
- **Lookup Tables (`Governorates`, `Protocols`, `Types`, `Age_Groups`):** Reference datasets feeding selection menus across the application.

### File System Write Permissions
When connecting via OLE DB, Microsoft Access creates a temporary lock file (`.laccdb` or `.ldb`) in the same directory as the database file:
- The directory containing the `.accdb` file **must** have **Modify** and **Write** permissions granted to the Windows user or service account running the application.
- Storing the active `.accdb` file directly inside `C:\Program Files` without elevated folder permissions may prevent lock file creation and cause connection errors.

---

## 4. Installation & Desktop Setup

### Option A: Standard Deployment via Installer (Recommended)
1. Run `MCIT_Dashboard_Setup.exe` as **Administrator**.
2. The installer automatically checks for and silently installs the 64-bit Visual C++ Redistributable and 64-bit Access Database Engine if missing.
3. Binaries are installed to `C:\Program Files\MCIT_Dashboard` with write permissions configured for the `data\` directory.
4. Desktop and Start Menu shortcuts are created for **MCIT Project Tracking System**.

### Option B: Running a Portable / Unpacked Archive
1. Extract the full archive to a local directory (e.g., `C:\MCIT_Dashboard`). Do not run from inside a compressed `.zip` folder.
2. If downloaded via a browser or Google Drive, remove Windows Mark of the Web (MotW) security blocks by running PowerShell as Administrator:
   ```powershell
   Unblock-File -Path "C:\MCIT_Dashboard\*" -Recurse
   ```
3. Ensure Visual C++ 2015–2022 (`x64`) and Microsoft Access Database Engine 64-bit are installed, then launch `MCIT-Dashboard.exe`.

### First-Time Database Selection & Path Management
1. On initial launch, if no configuration exists, a native Windows file picker opens automatically.
2. Browse to and select your `.accdb` file (e.g., `dashboard-DevelopmentProjects_Data.accdb`).
3. The path is persisted to `%APPDATA%\mcit-access-backend\db-config.json`. Subsequent launches load this path automatically.
4. **Updating the Path Later:**
   - Click **«تغيير مسار قاعدة البيانات»** (Change Database Path) on the Login screen, or
   - Click **«Select Different Database File»** on the `/db-error` recovery page if the file was moved or renamed.

---

## 5. Server Hosting & Terminal Deployment (IT Guide)

### Multi-Device LAN Access
- When running on the host machine, the server's LAN URL is displayed at the bottom of the desktop login screen (e.g., `http://192.168.1.50:8080`).
- Any device on the same local subnet or VPN can access the platform via a web browser using that URL.

### Headless Server Setup (Bypassing the Interactive File Dialog)
In terminal-only or Windows Server Core environments where GUI dialogs cannot receive user input, configure the database path using one of the following methods:

#### Method 1: Pre-Seed `db-config.json` via PowerShell (Recommended)
Run this script before launching `MCIT-Dashboard.exe` or `node server.js`:
```powershell
$ConfigDir = "$env:APPDATA\mcit-access-backend"
if (!(Test-Path $ConfigDir)) {
    New-Item -ItemType Directory -Path $ConfigDir -Force | Out-Null
}

$DbPath = "C:\MCIT_Data\dashboard-DevelopmentProjects_Data.accdb"
$ConfigContent = @{ dbPath = $DbPath } | ConvertTo-Json

Set-Content -Path "$ConfigDir\db-config.json" -Value $ConfigContent -Encoding UTF8
```

#### Method 2: Direct Node.js Server Execution (No Electron UI)
1. Ensure Node.js (`x64`) is installed on the server.
2. Place the `.accdb` file in `<AppDirectory>\data\dashboard-DevelopmentProjects_Data.accdb` (or pre-seed `db-config.json`).
3. Start the Express server directly from the terminal:
   ```powershell
   cd "C:\Program Files\MCIT_Dashboard\resources\app"
   node server.js
   ```

#### Method 3: One-Time Remote Desktop (RDP) Setup
1. Connect via RDP, run `MCIT-Dashboard.exe` once, and select the database file via the dialog to generate `%APPDATA%\mcit-access-backend\db-config.json`.
2. Register `MCIT-Dashboard.exe` or `node server.js` in **Windows Task Scheduler** to start automatically on system boot.

### Network & Firewall Configuration
1. **Static IP:** Assign a static IPv4 address or DHCP reservation to the host server.
2. **Allow Port `8080`:** Run PowerShell as Administrator to open inbound traffic on TCP port `8080`:
   ```powershell
   New-NetFirewallRule -DisplayName "MCIT Dashboard Port 8080" `
       -Direction Inbound `
       -Protocol TCP `
       -LocalPort 8080 `
       -Action Allow
   ```

---

## 6. End-User Guide

1. **Log In:** Open the desktop app or navigate to `http://<Host-IP>:8080` in your browser and sign in with your `username` and `password`.
2. **Select & Save Active Project (Required):**
   - Open **الإعدادات (Settings)** from the sidebar.
   - Select your target project from the dropdown (populated from `user_proj`) and click **حفظ (Save)**.
   - Accessing modules without an active project will automatically redirect you to Settings.
3. **Navigate Modules:** Manage and filter records across **Dashboard**, **Events**, **Training Programs**, **Trainees**, **Outputs**, and **Products** according to your role permissions (`admin = True` for full create/edit/delete; `admin = False` for read/filter only).

---

## 7. Troubleshooting

| Issue | Cause | Resolution |
| :--- | :--- | :--- |
| **Database Connection Error (`/db-error`)** | Moved/renamed `.accdb` file, missing folder Modify permissions for `.laccdb` lock files, or missing 64-bit Access Engine. | Verify folder write permissions, confirm the 64-bit Access Engine is installed, and click **Select Different Database File** on `/db-error`. |
| **Redirected to Settings Page** | No active project selected in the current session. | Open **الإعدادات (Settings)**, select an assigned project, and click **حفظ (Save)**. |
| **Client Devices Cannot Connect** | Host app not running, subnet isolation, or Windows Firewall blocking port `8080`. | Confirm the server is running on the same LAN/VPN and verify the firewall rule via `Get-NetFirewallRule -DisplayName "*8080*"`. |
| **Windows SmartScreen Block** | Mark of the Web attribute on unpacked downloads. | Run `Unblock-File -Path "C:\MCIT_Dashboard\*" -Recurse` in an elevated PowerShell prompt. |