# PLAN: Rural Development Assistant - FastAPI Backend (MongoDB Edition)

Roadmap for building the Python-based AI backend using FastAPI, MongoDB, and ChromaDB.

## Phase 1: Environment & Persistence
- [ ] Populate `requirements.txt` and initialize FastAPI app.
- [ ] Configure **MongoDB** connection using `Motor` and `Beanie`.
- [ ] Implement user authentication (JWT + Password Hashing).
- [ ] Setup persistent **ChromaDB** storage for vector search.

## Phase 2: AI Orchestration (Gemini + RAG)
- [ ] Integrate **Google Gemini Pro** SDK.
- [ ] Build a search-and-generate pipeline (RAG) using ChromaDB context.
- [ ] Create dynamic assistants for **Agriculture, Health, Education, and Jobs**.
- [ ] Implement multilingual routing (English, Odia, Hindi).

## Phase 3: Domain Logic & Multimodal
- [ ] PDF document parsing and indexing into ChromaDB.
- [ ] Image analysis logic for crop/medical report detection.
- [ ] Chat History persistence in MongoDB.
- [ ] HITL (Human-in-the-Loop) flagging system.

## Phase 4: Integration & Testing
- [ ] Update frontend Axios client to match FastAPI endpoints.
- [ ] End-to-end testing of Chat, Auth, and File Uploads.
- [ ] Performance and security audits using `.agent/scripts`.

## Open Questions for USER
- Are you using **MongoDB Atlas** or a local instance?
- Do you want ChromaDB to store data in a specific folder (e.g., `server/data/chroma`)?
- What is the first "service mode" we should focus on for the knowledge base (e.g., Agriculture or Health)?
