# 🎓 EduPath — AI Educational Career Advisor

A clean, fully featured web interface for an AI-powered educational career advisor, built on top of a **Langflow agent** exposed via REST API.

---

## 📸 Features

### 4 Core User Options

| Option | Description |
|---|---|
| 🚀 **Career Path Explorer** | Discover top career paths by interest, salary, and market demand |
| 📚 **Education Roadmap** | Get a step-by-step academic plan with university & course suggestions |
| 🧠 **Skill Gap Analyzer** | Identify missing skills and find the best resources to learn them |
| 🏆 **Scholarships & Funding** | Find scholarships, grants, and financial aid programs worldwide |

### Additional Capabilities

- **Live AI Chat** — Full conversational interface with session memory
- **Quick Prompts** — One-click starter questions for common topics
- **Typing Indicator** — Animated dots while AI is thinking
- **Markdown Rendering** — Bold text, bullet points, and paragraphs rendered cleanly
- **Session Persistence** — Each browser session maintains conversation context
- **Clear Chat** — Reset conversation with a new session ID
- **Responsive Design** — Works on desktop, tablet, and mobile

---

## 🗂 Project Structure

```
career-advisor/
├── index.html      # Main HTML page (layout, sections, chat UI)
├── style.css       # All styling (responsive, custom properties)
├── app.js          # API integration, chat logic, UI interactions
└── README.md       # This file
```

---

## ⚙️ Setup & Configuration

### Prerequisites

1. **Langflow** must be running locally:
   ```bash
   pip install langflow
   langflow run
   ```
   By default, Langflow starts on `http://localhost:7860`.

2. Your **Langflow agent flow** must be deployed and active.

### Configuration

Open `app.js` and update the `CONFIG` block at the top:

```js
const CONFIG = {
  apiKey: 'sk-your-api-key-here',
  url: 'http://localhost:7860/api/v1/run/YOUR-FLOW-ID',
  outputType: 'chat',
  inputType: 'chat',
};
```

| Field | Description |
|---|---|
| `apiKey` | Your Langflow API key (from Langflow Settings) |
| `url` | Full API endpoint URL for your flow |
| `outputType` | Leave as `"chat"` for conversational agents |
| `inputType` | Leave as `"chat"` for text input |

---

## 🚀 Running the App

### Option 1 — Open Directly (Simplest)

Just open `index.html` in your browser:

```
Double-click career-advisor/index.html
```

> ⚠️ **CORS Note:** Browsers block `fetch()` requests from `file://` origins. Use Option 2 or 3 to avoid this.

### Option 2 — Python HTTP Server (Recommended)

```bash
cd career-advisor
python -m http.server 3000
```

Then visit: [http://localhost:3000](http://localhost:3000)

### Option 3 — Node / npx serve

```bash
cd career-advisor
npx serve .
```

### Option 4 — VS Code Live Server

Install the **Live Server** extension in VS Code, right-click `index.html` → **Open with Live Server**.

---

## 🔐 Enabling CORS on Langflow

If you see CORS errors in the browser console, start Langflow with CORS enabled:

```bash
langflow run --host 0.0.0.0 --port 7860
```

Or set the environment variable:

```bash
LANGFLOW_CORS_ORIGINS="*" langflow run
```

---

## 🌐 Deploying to Production

To make EduPath publicly accessible:

1. **Deploy Langflow** to a cloud server (AWS, GCP, Railway, Render, etc.)
2. Update `CONFIG.url` in `app.js` to your production API endpoint
3. Host the static files (`index.html`, `style.css`, `app.js`) on:
   - GitHub Pages
   - Netlify (drag & drop the folder)
   - Vercel (`vercel deploy`)
   - Any static hosting service

---

## 🛠 Customization

### Changing the AI Agent Focus

Edit the `data-prompt` attribute on each `.card` in `index.html` to customize what each button sends to the AI.

### Adding More Feature Cards

Copy a `.card` block in `index.html` and update:
- `data-prompt` — the prompt to send
- `card-icon` — emoji and color
- `h3` — card title
- `p` — description text
- `card-features` list items

### Changing the Color Theme

Update CSS custom properties in `style.css`:

```css
:root {
  --primary: #4f46e5;        /* Main accent color */
  --primary-dark: #3730a3;   /* Hover state */
  --primary-light: #eef2ff;  /* Light tint */
}
```

---

## 📡 API Reference

The app makes `POST` requests to the Langflow API:

**Request:**
```json
POST /api/v1/run/{flow-id}
Headers: { "x-api-key": "...", "Content-Type": "application/json" }

{
  "output_type": "chat",
  "input_type": "chat",
  "input_value": "User's message here",
  "session_id": "uuid-v4"
}
```

**Response:** Standard Langflow chat output — the app parses `outputs[0].outputs[0].results.message.text`.

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

*Built with HTML, CSS, vanilla JavaScript + Langflow AI Agent*
