# Firebase Configuration Template

Copy this file to `.env.local` and replace with your actual Firebase credentials.

Get these values from Firebase Console > Project Settings > General > Your apps > Web app

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Setup Instructions:

1. Go to https://console.firebase.google.com/
2. Select your project (or create a new one)
3. Go to **Project Settings** > **General**
4. Scroll down to "Your apps" section
5. Click on the web app icon (`</>`) or "Add app" if you haven't created one
6. Copy the config values
7. Create a `.env.local` file in the project root with your actual values
8. Enable **Authentication** > **Sign-in method** > **Anonymous**
9. Enable **Firestore Database** > **Create database** > **Start in test mode**
