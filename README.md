# CampusAssist AI

**Live Demo:** [https://codealphacampusassist.vercel.app](https://codealphacampusassist.vercel.app)

> *Your intelligent campus companion.*

**CampusAssist AI** is an AI-powered college helpdesk website built to help students find clear, reliable answers about their campus—covering admissions, academics, examination rules, scholarships, placements, hostels, fees, campus facilities, internships, and student services. It was developed for the **CodeAlpha AI Internship (Task 2: Chatbot for FAQs)** and combines a real in-browser NLP matching engine with document search and Google Gemini so every answer stays transparent and grounded.

## How It Answers Questions

1. **Text Preprocessing & NLP Matching:** When a student asks a question, the app cleans the text, removes stop words, applies stemming, converts it into TF-IDF vectors, and compares it against the FAQ database using **cosine similarity**.
2. **Document Search (RAG):** It also scans uploaded college documents in chunks and pulls in relevant passages with exact source citations.
3. **Hybrid AI or Local NLP:** In **Hybrid AI** mode, Google Gemini turns matched FAQs and document snippets into clear, conversational answers (in **English** or **Telugu**). If Gemini is unavailable or times out, it automatically falls back to **Local NLP** so students always get an instant answer.
4. **Smart Fallbacks:** If a question scores below the similarity threshold (default `0.20`), the chatbot lets the student know instead of guessing and suggests the top 3 closest FAQs.

## What's Inside the Website

- **Dashboard:** A clean home screen with quick access to the AI Assistant, 10 clickable campus category cards, popular FAQs, recently asked questions, and bookmarked answers.
- **AI Assistant:** A modern chat workspace with **Hybrid AI** / **Local NLP** toggles, **English & Telugu** language support, voice input, text-to-speech, copy/bookmark/feedback buttons, clickable suggested questions, and an expandable **Technical Details** panel showing processed tokens, matched FAQ, and similarity score.
- **FAQ Explorer:** A searchable library of 50 demonstration college FAQs with category filters, expandable Q&A cards, bookmarks, related questions, and an *Ask AI* shortcut on every card.
- **Document Library:** Upload `.txt` or `.md` college files so the assistant can search them, cite the exact document chunk in replies, and manage or delete uploaded files.
- **Chat History:** Browse, search, rename, reopen, or delete past conversations saved in the browser.
- **Bookmarks:** Save useful chatbot replies and FAQ answers to revisit anytime.
- **Admin Panel:** Add, edit, or delete FAQs, import/export datasets in CSV or JSON format, rebuild the TF-IDF search index, review unanswered questions and student feedback, and view live **Recharts** usage analytics.
- **Settings:** Switch between light and dark mode, adjust the NLP similarity threshold slider, and reset demo data.

*Note: All college FAQs and sample documents shown in the live demo are fictional demonstration data.*
