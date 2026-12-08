# CampusFix AI — Milestone 2 project

A Next.js + React application for reporting and tracking campus maintenance issues. Gemini AI analyzes a report, suggests a short title, classifies its category, estimates priority, and recommends a next step.

## Features
- React functional components, JSX, props and reusable UI components
- `useState`, `useEffect`, controlled form inputs and event handling
- React Context API (`createContext`, Provider, `useContext`) for shared complaint state
- Tailwind CSS responsive layout
- AI REST endpoint at `/api/ai-triage`, called with Fetch API
- Loading and error states for AI requests
- CRUD: create reports, read/list reports, update status, delete reports
- Browser localStorage persistence for this demonstration

## Requirements
- Node.js 20.9 or newer
- A Gemini API key (optional for the app to run; required for AI analysis)

## Run in VS Code (Windows PowerShell)

1. Extract the ZIP.
2. Open the extracted `CampusFix-AI` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```powershell
npm install
```

5. Create a file named `.env.local` in the project root (same folder as `package.json`).
6. Put this line in it, replacing the placeholder with your own key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
```

7. Start the app:

```powershell
npm run dev
```

8. Open `http://localhost:3000` in your browser.

If you add or change `.env.local` while the server is running, stop it with `Ctrl + C` and run `npm run dev` again.

## Get a Gemini API key
Use Google AI Studio: https://aistudio.google.com/app/apikey
Do not paste the key into React/client-side files. Do not upload `.env.local` to GitHub. `.gitignore` already excludes `.env` files.

## Test the application
1. Enter a description such as: "The Wi-Fi connection in the library keeps disconnecting for students."
2. Enter a location such as: "Central library, first floor".
3. Click **Analyze with AI**. Confirm the suggested title, category, priority and action appear.
4. Click **Submit report**.
5. Change the report status from Pending to In Progress, then Resolved.
6. Delete a report and refresh the page to confirm saved reports persist in this browser.

## Important implementation note
This is a working academic prototype. Reports are stored in the browser's localStorage, so they are local to that browser/device and are not shared with a real campus administration team. For a production deployment, connect a database such as Supabase or PostgreSQL and add authentication/roles.

## Deploy
1. Push the project to GitHub (keep `.env.local` out of the repository).
2. Import the repository into Vercel.
3. In Vercel → Project Settings → Environment Variables, add `GEMINI_API_KEY` with your key.
4. Deploy. The live URL will be provided by Vercel.
5. Test AI analysis on the deployed URL.

## Suggested project explanation for demo
"CampusFix AI addresses the problem of campus maintenance complaints being scattered or difficult to track. Students can submit an issue with its location. Gemini AI analyzes the description, suggests a category and priority, and recommends a next action. The dashboard allows users to view reports, track their status and delete reports. React Context shares complaint data across components, while localStorage keeps the prototype's data after refresh."
