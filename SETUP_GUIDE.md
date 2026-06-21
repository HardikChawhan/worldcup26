# World Cup Oracle Setup Guide

Welcome to the **World Cup Oracle** project. This guide provides step-by-step instructions on how to set up the project locally, configure Firebase, and launch the application.

## 1. Environment Setup

Copy `.env.example` to `.env` and fill in the missing values.

```bash
cp .env.example .env
```

Your `.env` file should look like this:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Football API Configuration
VITE_API_FOOTBALL_KEY=your_rapidapi_key
VITE_API_FOOTBALL_HOST=v3.football.api-sports.io

# Simulation Mode (for testing)
VITE_SIMULATION_MODE=true
```

> [!NOTE]
> Since you want to use the free plan, make sure you configure your Firebase project on the Spark plan. This project is optimized to run entirely on client-side logic + Firestore Security Rules without needing Firebase Cloud Functions.

## 2. Firebase Project Setup

### Enable Authentication
1. Go to your Firebase Console.
2. Select **Authentication** from the left menu.
3. Click **Get Started** and enable **Google** (for users) and **Email/Password** (for the Admin account).

### Create the Admin Account
1. Under **Authentication** -> **Users**, click **Add User**.
2. Enter the Admin credentials:
   - **Email:** `worldcup@wco.admin`
   - **Password:** `hardik#07feb2004`
3. Copy the **User UID** generated for this account.

### Initialize Firestore
1. Select **Firestore Database** from the left menu.
2. Click **Create database** (Start in production mode).
3. Under the `settings` collection, create a document named `admins`:
   - Add a field `adminUids` (Type: Array) and paste the **User UID** you copied earlier.
   - Example: `adminUids: ["YOUR_ADMIN_UID_HERE"]`
4. Deploy the Firestore Rules using the Firebase CLI (see deployment section).

## 3. Running Locally

Install the dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Visit `http://localhost:5173` to access the application.

## 4. Deployment

Deploy the project to Firebase Hosting using the Firebase CLI.

```bash
npm run build
firebase deploy --only hosting,firestore:rules
```

> [!TIP]
> **Admin Operations**: Login with your admin credentials (`worldcup@wco.admin`) to access the `/admin` portal. From there, you can simulate tournament progression, settle matches, and trigger the final leaderboard reveal.
