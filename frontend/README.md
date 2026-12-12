# CareerQuest frontend

## Deploy to Vercel

1. Import the GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Deploy. The included `vercel.json` sends app routes to the Vite entry point so refreshing a route works.

The frontend reads the backend API URL from `VITE_API_BASE_URL`. Set it in Vercel's project environment variables to the deployed backend URL ending in `/api` (for example, `https://your-backend.example.com/api`), then redeploy. If the backend is not deployed, the app uses `http://localhost:3000/api`; the frontend can still be deployed, but login, jobs, applications, and other API-backed features will not work for visitors.

For local development, copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to your backend URL.
