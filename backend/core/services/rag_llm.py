"""Retrieval + optional OpenAI completion over ClubDocument rows."""

import os
import re
from django.conf import settings

from core.models import ClubDocument


def _tokenize(q):
    return [t for t in re.split(r"\W+", (q or "").lower()) if len(t) > 2]


def retrieve_documents(query, limit=6):
    tokens = _tokenize(query)
    qs = ClubDocument.objects.all()
    if not tokens:
        return list(qs[:limit])
    ranked = []
    for doc in qs:
        text = (doc.title + " " + doc.body + " " + doc.tags).lower()
        score = sum(1 for t in tokens if t in text)
        ranked.append((score, doc))
    ranked.sort(key=lambda x: x[0], reverse=True)
    return [d for s, d in ranked if s > 0][:limit] or list(qs[:limit])


def build_context(docs):
    parts = []
    for d in docs:
        parts.append(f"### {d.title}\n{d.body[:4000]}")
    return "\n\n".join(parts)


def answer_with_llm(query, context, user_role):
    key = getattr(settings, "OPENAI_API_KEY", "") or os.environ.get("OPENAI_API_KEY", "")
    model = getattr(settings, "OPENAI_MODEL", os.environ.get("OPENAI_MODEL", "gpt-4o-mini"))
    if not key:
        return None
    try:
        from openai import OpenAI

        client = OpenAI(api_key=key)
        system = (
            "You are Raja Club Athletic's internal assistant. Answer only from the provided CONTEXT. "
            "If context is insufficient, say what is missing. Audience role: "
            f"{user_role}. Be concise, professional, French or English as appropriate to the question."
        )
        user_msg = f"CONTEXT:\n{context}\n\nQUESTION:\n{query}"
        r = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_msg},
            ],
            temperature=0.2,
            max_tokens=900,
        )
        return r.choices[0].message.content.strip()
    except Exception as exc:
        return f"[LLM error] {exc}"


def rag_answer(query, user_role="staff"):
    docs = retrieve_documents(query)
    context = build_context(docs)
    llm = answer_with_llm(query, context, user_role)
    if llm:
        return {
            "mode": "rag_llm",
            "answer": llm,
            "sources": [{"id": d.id, "title": d.title} for d in docs],
        }
    # Offline: template answer from top snippets
    snippets = "\n".join(f"- {d.title}: {d.body[:280].strip()}…" for d in docs[:4]) or "(No documents in knowledge base.)"
    return {
        "mode": "rag_offline",
        "answer": (
            f"[Offline RAG] Based on {len(docs)} retrieved club document(s), key excerpts:\n{snippets}\n\n"
            f"Refined intent for role={user_role}: prioritize first-team sporting continuity and governance traceability. "
            "Set OPENAI_API_KEY for full LLM answers."
        ),
        "sources": [{"id": d.id, "title": d.title} for d in docs],
    }
