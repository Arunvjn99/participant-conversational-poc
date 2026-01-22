# How to Start the Servers

## Quick Start

### 1. Start Backend Server (Terminal 1)

```bash
cd server
npm install  # Only needed first time
npm run dev
```

**Expected output:**
```
🚀 Retirement AI Server running on port 3001
📡 CORS enabled for: http://localhost:5173
🤖 OpenAI Model: gpt-4o
```

### 2. Start Frontend Server (Terminal 2)

```bash
npm install  # Only needed first time
npm run dev
```

**Expected output:**
```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## Configuration

### Backend Environment Variables

Create `server/.env`:
```
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

### Frontend Environment Variables (Optional)

Create `.env` in root:
```
VITE_API_URL=http://localhost:3001
```

## Troubleshooting

### Connection Failed Error

If you see "Connection failed" in the UI:

1. **Check backend is running:**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return: `{"status":"ok",...}`

2. **Check backend logs:**
   Look for errors in the backend terminal

3. **Verify port:**
   - Backend: `http://localhost:3001`
   - Frontend: `http://localhost:5173` (or check terminal output)

4. **Check CORS:**
   Make sure `CORS_ORIGIN` in `server/.env` matches your frontend URL

### Backend Won't Start

1. **Check dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Check TypeScript:**
   ```bash
   cd server
   npx tsc --noEmit
   ```

3. **Check OpenAI API key:**
   Make sure `OPENAI_API_KEY` is set in `server/.env`

### Frontend Can't Connect

1. **Check API URL:**
   - Default: `http://localhost:3001`
   - Set `VITE_API_URL` in `.env` if different

2. **Check browser console:**
   - Open DevTools (F12)
   - Look for CORS errors or network errors

3. **Test backend directly:**
   ```bash
   curl -X POST http://localhost:3001/api/assistant \
     -H "Content-Type: application/json" \
     -d '{"message":"Hello"}'
   ```

## Testing

1. Open browser: `http://localhost:5173`
2. Navigate to Voice Mode / Retirement Assistant
3. Try asking: "I want to take a loan"
4. Should get a response from the AI

## Ports

- **Backend:** 3001 (configurable via `PORT` in `server/.env`)
- **Frontend:** 5173 (default Vite port, or next available)

## Both Servers Must Be Running

⚠️ **Important:** Both servers must be running simultaneously:
- Backend handles AI requests
- Frontend serves the UI

If only one is running, you'll see connection errors.




