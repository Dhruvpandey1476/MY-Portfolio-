# Dhruv Pandey — Portfolio

Personal portfolio for Dhruv Pandey, a Generative AI and Agentic AI engineer. Built with React and Vite, with an AI assistant powered by a FastAPI + Groq backend.

```
react-portfolio/    React (Vite) frontend
chatbot-backend/    FastAPI + Groq chatbot backend
```

## Features

- **Knowledge-graph hero** — an animated canvas behind the hero section. Skill nodes drift and connect, and the cursor acts as a query that lights up nearby nodes and their neighbours. Clicking sends a pulse through the graph.
- **Retrieval explainer** — toggle between hierarchical RAG and GraphRAG illustrations.
- **Project gallery** — horizontally scrolling cards for each project, with links to GitHub and live demos.
- **Experience, skills and certifications** — internships, toolkit and selected certifications.
- **Recognition** — hackathon results and open-source contributions.
- **Contact form** — sends through EmailJS, and falls back to a prefilled Gmail draft when EmailJS is not configured.
- **AI assistant** — a floating chat widget that answers questions about Dhruv's work.
- **Light and dark themes**, and reduced motion for visitors who prefer it.

## Quick start

Run the backend and frontend in two terminals.

### Backend

```bash
cd chatbot-backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # then set GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

API docs are available at http://localhost:8000/docs.

### Frontend

```bash
cd react-portfolio
npm install
cp .env.example .env            # VITE_CHATBOT_URL already points at localhost:8000
npm run dev
```

Open http://localhost:5173.

## Project structure

```
react-portfolio/
├── src/
│   ├── App.jsx              Page layout and scroll animations (GSAP + Motion)
│   ├── index.css            Design system and styles
│   ├── portfolio-data.js    Projects, experience, skills, achievements, certifications
│   ├── data.jsx             Social links and base project data
│   ├── lib/heroGraph.js     Knowledge-graph canvas for the hero
│   └── components/
│       ├── Contact.jsx      Contact section and form
│       └── Chatbot.jsx      Floating AI assistant
├── public/                  Portrait, resume PDFs, project images
└── .env.example

chatbot-backend/
├── main.py                  FastAPI app, Groq integration, assistant knowledge base
├── requirements.txt
└── .env.example
```

Other files in `src/components/` and `src/hooks/` belong to an earlier version of the site and are not imported.

## Configuration

### Chatbot (Groq)

Create a free API key at https://console.groq.com and add it to `chatbot-backend/.env`:

```
GROQ_API_KEY=your_key_here
```

The assistant's knowledge lives in `SYSTEM_PROMPT` in `chatbot-backend/main.py`. Update it when your experience or projects change.

### Contact form (EmailJS, optional)

1. Create a free account at https://emailjs.com and add an email service.
2. Create a template with the variables `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`, `{{to_name}}` and `{{reply_to}}`.
3. Add the IDs to `react-portfolio/.env`:

```
VITE_EMAILJS_SERVICE_ID=service_xxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxx
VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxx
```

### Editing content

- Projects, experience, skills, achievements and certifications: `react-portfolio/src/portfolio-data.js`
- Social links and email: `react-portfolio/src/data.jsx`
- Resume: `react-portfolio/public/Dhruv_Pandey_Resume_GenAI_Agentic_v4.pdf`
- Project images: `react-portfolio/public/projects/`

## Deployment

The frontend and backend deploy separately.

**Frontend (Vercel or Netlify)**

```bash
cd react-portfolio
npm run build        # outputs to dist/
```

Set `VITE_CHATBOT_URL` and the `VITE_EMAILJS_*` variables in the hosting dashboard.

**Backend (Render, Railway, or any Docker host)**

Deploy `chatbot-backend/`, set `GROQ_API_KEY`, then use the deployed URL as `VITE_CHATBOT_URL` in the frontend. CORS currently allows all origins, so restrict `allow_origins` in `main.py` to your domain in production.

The root `Dockerfile` builds the frontend and runs the backend on port 8000. The backend does not serve the built frontend, so host `dist/` separately.

## Chatbot API

| Endpoint  | Method | Description                                      |
|-----------|--------|--------------------------------------------------|
| `/health` | GET    | Status and model                                 |
| `/chat`   | POST   | `{ message, history }` → `{ response, model }`   |
| `/docs`   | GET    | Swagger UI                                       |

The backend uses `qwen/qwen3.8-27b` on Groq by default. Groq retires models from time to time; to switch, set `GROQ_MODEL` in `chatbot-backend/.env` or in your host's environment variables (see https://console.groq.com/docs/models).

## Tech stack

- **Frontend:** React 19, Vite, GSAP (ScrollTrigger), Motion, EmailJS
- **Backend:** FastAPI, Uvicorn, Groq
- **Fonts:** Manrope, DM Sans, JetBrains Mono

## Scripts

```bash
# Frontend (react-portfolio/)
npm run dev       # development server on localhost:5173
npm run build     # production build to dist/
npm run preview   # preview the production build
npm run lint      # ESLint

# Backend (chatbot-backend/)
uvicorn main:app --reload --port 8000
```
