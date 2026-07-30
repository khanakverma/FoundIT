# FoundIT — Campus-Wide Lost and Found Management System

> An automated, campus-wide lost and found platform powered by multimodal AI verification, real-time tracking, and automated security workflows.

[![Tech Stack: MERN](https://img.shields.io/badge/Stack-MERN-blue.svg)](https://react.dev/)
[![AI Powered](https://img.shields.io/badge/AI-Gemini%20API-orange.svg)](https://deepmind.google/technologies/gemini/)
[![Testing: Playwright](https://img.shields.io/badge/Testing-Playwright%20End--to--End-green.svg)](https://playwright.dev/)

---

## 📌 Overview

**FoundIT** replaces traditional, fragmented campus lost-and-found processes (such as manual ledgers and chaotic messaging groups) with a centralized, digital ecosystem. Designed specifically for university campuses like **VIT Vellore**, FoundIT streamlines item reporting, automates similarity matching using AI, and enables campus security to manage verification and claim appointments effortlessly.

## ✨ Key Features

* **Multimodal AI Reporting & Pre-Validation:** Powered by the **Gemini API**, the system checks user-submitted photos and descriptions upon submission to ensure logical consistency (e.g., verifying an image uploaded under "Electronics" is actually a smartphone).
* **Intelligent Item Matching:** Calculates a confidence score by cross-referencing text descriptions and visual data between lost and found logs.
* **Interactive Geo-Location Pinning:** Integrates Google Maps API allowing students to pin exact lost/found locations on campus down to the room and floor level.
* **Security & Admin Dashboard:** Allows campus security officers to review claims, schedule in-person verification meetings during office hours, or flag suspicious claims.
* **Multilingual Chatbot:** Assisting security personnel and students in their preferred languages (e.g., Hindi, English) to eliminate language barriers.
* **Predictive Reliability Layer:** Automatic fallback to an in-memory database (`MongoMemoryServer`) during local network disruptions, ensuring continuous availability.

---

## 🛠️ Tech Stack

### **Frontend**
* **React.js** — User interface components
* **Tailwind CSS** — Modern styling and responsive design
* **Google Maps API** — Geolocation mapping for campus pins

### **Backend**
* **Node.js & Express.js** — REST API endpoints and server processing
* **WebSockets / Push Notifications** — Real-time user updates
* **Gemini API** — Multimodal vision and natural language processing

### **Database & In-Memory Layer**
* **MongoDB** — Persistent primary database
* **MongoMemoryServer** — High-availability fallback engine

### **Testing & QA**
* **Playwright** — End-to-end automated UI testing (28+ test suites)

---

## 📂 Data Models (MongoDB Schema)

* **Users Collection:** `_id`, `name`, `email`, `password`, `role` (student, staff, security, admin)
* **Items Collection:** `_id`, `type` (lost/found), `name`, `category`, `description`, `location`, `roomFloor`, `latitude`, `longitude`, `date`, `color`, `imageUrl`, `reportedBy`, `createdAt`
* **Claims Collection:** `_id`, `itemId`, `userId`, `userName`, `userEmail`, `userPhone`, `verificationDetails`, `status`, `meetingDate`, `meetingTime`, `meetingLocation`, `adminComments`

---

## 🚀 Getting Started

Follow the steps below to set up and run **FoundIT** on your local machine.

---

## 📋 Prerequisites

Ensure you have the following installed before starting:

- **Node.js** (v18 or later)
- **npm**
- **Git**
- **MongoDB**
  - Local MongoDB instance **or**
  - MongoDB Atlas Cluster
- **Gemini API Key**
- **Google Maps API Key**

---

## 📥 1. Clone the Repository

```bash
git clone https://github.com/your-username/FoundIT.git
cd FoundIT
```

---

## ⚙️ Backend Setup (Express.js & Node.js)

### Navigate to the Backend Directory

```bash
cd backend
```

### Install Dependencies

```bash
npm install
```

### Create Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

GEMINI_API_KEY=your_gemini_api_key

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d
```

### Start the Backend Server

```bash
npm run dev
```

The backend will start on:

```
http://localhost:5000
```

---

## 🎨 Frontend Setup (React + Tailwind CSS)

### Navigate to the Frontend Directory

```bash
cd ../frontend
```

### Install Dependencies

```bash
npm install
```

### Create Environment Variables

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### Start the Frontend Development Server

```bash
npm run dev
```

The frontend will be available at:

```
http://localhost:5173
```

---

## 🧪 Automated Testing (Playwright)

### Install Playwright (First-Time Setup)

```bash
npx playwright install
```

### Run the Test Suite

```bash
npx playwright test
```

### View the Test Report

```bash
npx playwright show-report
```

---

