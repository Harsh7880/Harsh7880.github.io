# Dating Profile Generator (ProfileAI)

React app: upload a selfie and get AI-generated dating profile answers plus 6 Midjourney-style photo prompts. Built with Vite + React.

## Run locally

```bash
npm install
npm run dev
```

App runs at **http://localhost:5173** (or next free port if 5173 is in use).

## Testing with TestSprite

This project is set up for [TestSprite](https://www.testsprite.com) frontend testing.

### 1. Get a TestSprite API key

1. Go to **[TestSprite Dashboard → Settings → API Key](https://www.testsprite.com/dashboard/settings/apikey)**.
2. Create a new API key and copy it.

### 2. Configure the API key

Set the key in your environment so the TestSprite MCP can use it:

- **Option A (recommended):** In Cursor, add to your environment or `.env` in this project:
  ```bash
  API_KEY=your_testsprite_api_key_here
  ```
- **Option B:** Configure it in your TestSprite MCP / IDE settings if your TestSprite integration reads the key from there.

### 3. Ensure the app is running

From the project root:

```bash
npm run dev
```

Keep the dev server running (e.g. on port 5173 or 5174).

### 4. Run TestSprite tests

In Cursor, you can say:

- **"Run TestSprite tests for the dating profile generator"** or  
- **"Help me test this project with TestSprite"**

The assistant will use the TestSprite MCP to run the frontend test plan.

### 5. Test plan and artifacts

- **Test plan:** `testsprite_tests/testsprite_frontend_test_plan.json`  
  Covers: page load, upload zone, button states, error message for invalid file, valid image upload, and Start Over.
- **Code summary:** `testsprite_tests/tmp/code_summary.yaml`  
  Used by TestSprite to understand routes and features.
- **Config:** `testsprite_tests/tmp/config.json`  
  Contains `localEndpoint` (e.g. `http://localhost:5173`). If your dev server runs on another port (e.g. 5174), update `localEndpoint` in this file to match.

After a run, reports and raw results appear under `testsprite_tests/` (e.g. `testsprite_tests/tmp/raw_report.md`, `testsprite_tests/testsprite-mcp-test-report.md`).

## Note on API usage

The “Generate My Dating Profile” flow calls the **Anthropic API** (Claude). For that to work in the app you need a valid Anthropic API key. TestSprite tests can still cover UI (upload, buttons, errors, Start Over) without calling the real API; the test plan is written so critical paths can be verified with the UI only.
