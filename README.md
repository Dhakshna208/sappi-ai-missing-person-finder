# AI Missing Person Identification System (Local)

This project is a locally deployable full-stack application for identifying missing persons using facial recognition embeddings (Face++) and Vector Search (Pinecone).

## Prerequisites
1.  **Node.js** installed.
2.  **MongoDB** running locally (`mongodb://localhost:27017`) or Atlas URI.
3.  **Face++ API Key & Secret** (Get from [Face++ Console](https://console.faceplusplus.com/)).
4.  **Pinecone API Key** (Get from [Pinecone Console](https://www.pinecone.io/)).

## Setup Instructions

### 1. Backend Setup
Navigate to the `backend` folder and configure your environment:
1.  Open `backend/.env`.
2.  Fill in your keys:
    ```env
    FACEPP_API_KEY=your_key_here
    FACEPP_API_SECRET=your_secret_here
    PINECONE_API_KEY=your_pinecone_key
    PINECONE_INDEX_NAME=missing_person_index
    EMAIL_USER=your_email@gmail.com
    EMAIL_PASS=your_app_password
    ```
3.  Install dependencies (already done) & Start Server:
    ```bash
    cd backend
    npm run dev
    ```
    Server runs on `http://localhost:5000`.

### 2. Frontend Setup
Navigate to the `frontend` folder:
1.  Start the React Dev Server:
    ```bash
    cd frontend
    npm run dev
    ```
    App runs on `http://localhost:5173`.

## Usage Guide
1.  **Bulk Upload**: Go to `/upload` to populate your "Known Database" with images.
2.  **Search**: Go to `/` (Home) and upload a missing person photo.
    *   If a match is found (Confidence > 80%), it shows immediately.
    *   If NO match is found, the case is saved.
    *   (Future Feature) New Bulk Uploads check against saved cases.

## Notes
-   **Demo Mode**: If Face++ API does not return a raw vector (depending on your plan), the `facepp.js` service is configured to generate a *Mock Vector* so you can verify the Pinecone/Mongo pipeline works.
-   **Email Alerts**: Ensure you use an App Password for Gmail.
