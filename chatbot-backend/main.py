"""
Dhruv Pandey — Portfolio Chatbot Backend
FastAPI + Groq (model set by GROQ_MODEL, default qwen/qwen3.8-27b)

Run:
  pip install fastapi uvicorn groq python-dotenv
  uvicorn main:app --reload --port 8000
"""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from pydantic import BaseModel
from typing import Literal
from groq import Groq
from groq import AsyncGroq
from dotenv import load_dotenv

load_dotenv()
# ── Groq client ──────────────────────────────────────────────────────────────
client = AsyncGroq(api_key=os.environ.get("GROQ_API_KEY"))
# Groq retires models over time; override with GROQ_MODEL instead of editing code.
MODEL = os.environ.get("GROQ_MODEL", "qwen/qwen3.8-27b")

# ── Dhruv's knowledge base — the system prompt ────────────────────────────────
SYSTEM_PROMPT = """You are Dhruv Pandey's portfolio assistant. Answer concisely and accurately from the facts below; if unsure, say so and suggest emailing dhruvpandey1476@gmail.com.
Dhruv is a Generative AI / Agentic AI engineer and B.Tech CSE student at ABES Institute of Technology (2024–2028). He focuses on RAG, multi-agent systems, agent orchestration, structured retrieval, LangChain, LangGraph, graph and vector databases, and LLM applications.
Experience: Founding Developer Intern at TripSynk (October 2026–present, remote travel-tech startup), building the web platform for trip organisers with Next.js and Supabase: a role-based organiser CRM with lead, departure and payment management, reusable itineraries, and an admin console for permissions and audit logs. Previously Generative AI Research Intern at Ve-Lyra Labs (June 2026–November 2026), where he built tax-domain retrieval and agent orchestration, including an index of 946 sections of the 1961 Income-tax Act and 553 sections of the 2025 Act. AI/ML Intern at Tranquiex Technologies (November 2025–May 2026): Rakshak, FocusX, and StudyMind. Research Analyst Intern at Nebulyn (October 2024–April 2025).
Projects: AgentNinja benchmarks agentic GraphRAG using grounding verification and multi-hop decomposition. Self-Corrective RAG grades retrieved documents, retries queries, and checks groundedness. FinMate is a multi-agent personal-finance platform. TokenNinja reduced inference tokens by 51% on its SP100 SEC filings benchmark while improving graded accuracy, and was a Top 5 TigerGraph GraphRAG Hackathon finalist. Other projects include CodeSight, an AI code review agent for Python repositories, as well as CredSight, Rakshak, FocusX, and Arogya AI.
Achievements: Winner of the Best Assessment & Feedback Automation track at Global AI Hackathon EdTech 3.0 as a solo participant among 1,100+ participants; Top 15 at JSS InOut Hacks 2026; GSSoC contributor with 10+ merged pull requests. Availability: open to internships, full-time roles, remote jobs, freelance AI/ML projects, and open-source collaborations. Contact: dhruvpandey1476@gmail.com; GitHub: https://github.com/Dhruvpandey1476; LinkedIn: https://www.linkedin.com/in/dhruv-pandey-8a99b1225.
Do not invent details or claim that a proposed feature has been implemented.
Reply in plain text only: no Markdown, asterisks, or headings. Use short sentences, or simple numbered lines for lists."""

# ── Pydantic models ────────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str

class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []

class ChatResponse(BaseModel):
    response: str
    model: str

# ── FastAPI app ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Dhruv Pandey Portfolio Chatbot",
    description="AI assistant powered by Groq",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # Lock down to your domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ─────────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "healthy", "model": MODEL, "provider": "groq"}

@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    if len(req.message) > 1000:
        raise HTTPException(status_code=400, detail="Message too long (max 1000 chars)")

    # Build messages list for Groq
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    # Include recent history (last 8 exchanges = 16 messages to manage context)
    recent_history = req.history[-16:] if len(req.history) > 16 else req.history
    for msg in recent_history:
        messages.append({"role": msg.role, "content": msg.content})

    # Add current user message
    messages.append({"role": "user", "content": req.message})

    try:
        completion = await client.chat.completions.create(
            model=MODEL,
            messages=messages,
            temperature=0.65,
            max_tokens=512,
            top_p=0.9,
            # Qwen 3 is a reasoning model; answers here are short facts, so skip thinking.
            extra_body={"reasoning_effort": "none"} if MODEL.startswith("qwen/") else None,
        )
        response_text = completion.choices[0].message.content or "I couldn't generate a response. Please try again."
        return ChatResponse(response=response_text, model=MODEL)

    except Exception as e:
        # 1. This forces Python to print the exact filename and line number that failed in your terminal
        import traceback
        print("\n=== BACKEND CRASH LOG ===")
        print(traceback.format_exc())
        print("=========================\n")
        
        # 2. This returns the actual error message to your browser's Network tab
        raise HTTPException(
            status_code=500, 
            detail=f"Internal Error: {str(e)}"
        )
               