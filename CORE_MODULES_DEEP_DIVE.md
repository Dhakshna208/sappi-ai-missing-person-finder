# 🔍 FindThem AI: Core Modules Deep Dive & Architecture

Welcome to the internal workings of **FindThem AI**. This document explains how our Missing Person Finder system works, from the moment an image is uploaded to the second an alert is sent. We've designed this guide to be clear for everyone—whether you're a developer or just curious about the magic behind the scenes.

---

## 🏗️ 1. The Big Picture (Architecture)

Think of FindThem AI like a high-tech detective agency. It has four main departments that work together:

1.  **The Receptionist (Frontend / UI):** This is the website where users interact, upload photos, and view results.
2.  **The Brain (Face Embedding Service):** This department uses Artificial Intelligence to "look" at faces and convert them into unique ID numbers.
3.  **The Vault (Pinecone Vector Database):** A specialized database that stores face maps and allows us to search through thousands of faces in milliseconds.
4.  **The Dispatcher (Alert Service):** This department sends out the alarms (emails/messages) when a match is found.

### The Flow:
`Image Upload` ➔ `AI Scan (Numbers)` ➔ `Compare with Vault` ➔ `Alert if Match Found`

---

## 🧠 2. The AI Core: Face Embedding Service
**File:** `backend/services/faceEmbeddingService.js`

### What it does:
Computers don't see "eyes" or "noses." They see math. This service uses an AI model called **Face-API.js** (based on a powerful technology called ResNet-34).

### Step-by-Step:
1.  **Loading Models:** When the system starts, it loads "weights"—pre-trained knowledge that tells the AI what a human face looks like.
2.  **Face Detection:** It scans the image to find a face. If the face is too blurry or obscured, it rejects it to ensure accuracy (Confidence threshold: 50%+).
3.  **Feature Mapping:** It identifies 68 specific points on the face (landmarks) like the corners of the eyes, tip of the nose, and jawline.
4.  **Numerical Fingerprinting:** It converts these features into a **128-dimension vector**.
    *   *Analogy:* Imagine a list of 128 numbers (e.g., `0.12, -0.05, 0.88...`). This is the "Face Fingerprint." No two faces have the same list of numbers!

---

## 🗄️ 3. The Memory: Pinecone Vector Database
**File:** `backend/services/pineconeService.js`

### Why we need it:
Standard databases (like Excel or SQL) are great for searching names, but they are terrible at searching "similar looking lists of numbers." 

### How it works:
*   **Vector Search:** We use **Pinecone**, a "Vector Database." It stores our 128-number face fingerprints.
*   **Cosine Similarity:** When you upload a new photo, Pinecone doesn't look for an "exact match." It looks for the math lists that are *closest* in "distance" to the new one.
*   **Speed:** It can compare one face against millions of others almost instantly.

---

## 🔔 4. The Voice: Alert Service
**File:** `backend/services/alertService.js`

### What happens when a match is found:
If the system finds a match with a high confidence score (e.g., 80% or higher), the Alert Service kicks in.

1.  **Email Alerts:** It uses **Nodemailer** + **Ethereal**. Instead of needing a complex Gmail setup, it generates a temporary "sandbox" email where you can see the result immediately.
2.  **Discord Pings:** If configured, it sends an urgent notification to a Discord channel via a Webhook.
3.  **The Report:** The alert includes:
    *   How confident the AI is ($ \% $ match).
    *   Where the person was last seen.
    *   Contact info for the person who found them.

---

## � 5. The Watchdog: Future Match System
**Files:** `backend/controllers/apiController.js` (Logic) & `backend/models/MissingCase.js` (State)

### The Problem:
What if you search for a missing person today, but they aren't found until tomorrow? You shouldn't have to keep searching every day.

### The Solution:
We implemented a **Passive Search** capability.

1.  **Saving the Case:** If you search and find *zero matches*, the system saves your search (the face fingerprint + your email) as an "ACTIVE CASE" in MongoDB.
2.  **Listening:** Every time a shelter or admin does a **Bulk Upload** of new faces found (e.g., from a database or camera feed), the system checks these new faces against all "ACTIVE CASES".
3.  **Auto-Alert:** If a new bulk upload matches an old active case (Confidence > 80%), the system:
    *   Automatically emails the original searcher!
    *   Says: *"Good news! We found a match for the missing person you searched for 3 days ago."*

---

## ⚙️ 6. Backend API & Logic
**File:** `backend/routes/apiRoutes.js`

The backend exposes 4 key "doors" (endpoints) for the frontend to use:

| Endpoint | Method | Purpose | Key Data |
| :--- | :--- | :--- | :--- |
| `/api/signup` | POST | Creates a user account. | Name, Email, Password |
| `/api/search-missing` | POST | **(Public Use)** User uploads a photo to find someone. | Image File, Searcher Email |
| `/api/bulk-upload` | POST | **(Admin Use)** Uploads multiple photos to the database. | Array of Images, Location Info |
| `/api/login` | POST | Authenticates the user. | Email, Password |

---

## �🔄 7. Step-by-Step Workflow (The Journey of an Image)

### Phase A: Registration (Adding a Missing Person)
1.  **Admin/User** uploads a photo of a missing person.
2.  The **AI Brain** generates the 128-number fingerprint.
3.  The fingerprint is stored in **Pinecone** (with a unique ID).
4.  The person's details (Name, Age, Case Info) are stored in **MongoDB** (our administrative database).

### Phase B: Search (Finding a Match)
1.  **A citizen** generates a "sighting" photo (upload).
2.  The **AI Brain** generates a fingerprint for this new photo.
3.  We ask **Pinecone**: *"Do you have any fingerprints that look 90% like this one?"*
4.  **Scenario 1 (Match Found):**
    *   Pinecone returns IDs.
    *   Backend fetches details from MongoDB.
    *   Alert sent to citizen.
5.  **Scenario 2 (No Match):**
    *   System saves the search as a "Future Case."
    *   Wait for future uploads...

---

## 🛠️ 8. Technology Stack Summary

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React + Vite | Fast, responsive user interface. |
| **Styling** | Plain CSS | Custom, vibrant design system. |
| **Backend** | Node.js / Express | The "traffic controller." |
| **AI Models** | Face-API.js / TensorFlow | The actual face recognition. |
| **Vector DB** | Pinecone | Storing and searching face math. |
| **Metadata DB** | MongoDB | Storing names, dates, and text info. |
| **Email** | Nodemailer / Ethereal | Sending the notifications. |

---

## 🛡️ 9. Accuracy & Reliability
*   **Min Confidence:** We only accept faces that the AI is at least 50% sure is a face.
*   **Euclidean Distance:** We measure the "gap" between numbers to determine match percentage.
*   **High-Res Models:** We use the `SsdMobilenetv1` model which is significantly more accurate than standard "tiny" face detectors.
