# 🧾 Hisaab — Interview-Ready Project Overview

> [!IMPORTANT]
> This document is designed for use in technical interviews. Practice each section out loud before your interview.

---

## 🎯 Elevator Pitch (30 seconds)

> "Hisaab is a **full-stack group expense management app** — think Splitwise, but with an AI twist. It lets groups of people create shared expenses, automatically splits them, and uses a **greedy debt-simplification algorithm** (implemented from scratch using max-heaps) to minimize the number of transactions needed to settle up. The standout feature is **AI-powered bill scanning** — users can photograph a restaurant bill and Gemini Vision automatically extracts items, prices, and quantities. The app also has **real-time group chat** via WebSockets. Everything is built on a modern MERN stack with Clerk for authentication."

---

## 🗂️ What is Hisaab?

**Hisaab** (Hindi/Urdu for "accounts" or "settlement") is a collaborative expense-splitting web application. It solves a very real problem: when a group of friends or colleagues share expenses (trips, dinners, rent), tracking who owes whom becomes chaotic. Hisaab centralizes this, auto-calculates debts, and minimizes settlement transactions.

---

## ✨ Key Functionalities

### 1. 👥 Group Management
- **Create a group** with a title and currency
- **Join via invite code** — a unique 14-character `nanoid` is auto-generated per group
- **Leave or delete** a group (only the group creator can delete)
- **Admin controls** — creator can remove members
- Groups store `simplifiedDebts[]` — a live, pre-computed debt graph updated on every change

### 2. 💸 Expense Tracking
- Add expenses with custom **splits** — not necessarily equal; each member's share is specified
- **Validation**: split amounts must sum to total (tolerance of ±₹1 to handle float rounding)
- View all group expenses or your personal expenses across all groups
- Delete expenses (only the payer can delete their own expense)
- Expenses are stored with `paidBy`, `splits[]`, `totalAmount`, `currency`, `description`

### 3. 🤖 AI-Powered Bill Scanning *(Standout Feature)*
- User **photographs a receipt/bill** and uploads it
- Image is uploaded to **Cloudinary** for persistent storage
- The Cloudinary URL is then sent to **Google Gemini Vision** (`gemini-3-flash-preview`)
- Gemini returns **structured JSON** (via `responseSchema`): item names, unit prices, quantities, total
- User then assigns item-level splits to group members in the UI
- The split data is aggregated per-user and stored as a standard `Expense` document
- Two documents are created: a `Bill` (with item-level details + image) and an `Expense` (for debt calculation)

### 4. ⚖️ Debt Simplification Algorithm *(Core DSA Feature)*
- Triggered **every time** an expense is added, deleted, or a settlement is made
- **Algorithm**:
  1. Compute `netBalance` for every member: `+amount` for money paid, `-amount` for share owed
  2. Separate into **creditors** (net positive) and **debtors** (net negative)
  3. Use **two max-heaps** (implemented from scratch in JS): one for creditors, one for debtors
  4. Greedily match the biggest creditor with the biggest debtor → creates one transaction, re-pushes the remainder
  5. Result: **minimum number of transactions** to settle the group
- Stored as `simplifiedDebts[]` in the Group document, served to the frontend on demand

> **Interview deep-dive:** This is the classic "minimize cash flow" problem. Time complexity: O(n log n) where n = number of members. The heap ensures we always pair the max creditor with max debtor efficiently.

### 5. 🤝 Settlements
- Record a payment from one member to another (`paidBy → paidTo`)
- Settlements are **factored into net balance** (they cancel out debt)
- Undo a settlement (soft-delete, then `simplifyDebt` recalculates)

### 6. 💬 Real-Time Group Chat
- Each group has a **live chat room** powered by Socket.IO
- On connection, the server fetches all groups the user belongs to and auto-joins those Socket.IO rooms
- Messages are **persisted in MongoDB** and also broadcast in real-time to all room members
- On initial load, historical messages are fetched via REST API

### 7. 🔐 Authentication (Clerk)
- **Clerk** handles sign-up, sign-in, session management, OAuth (Google, etc.)
- `clerkMiddleware()` on every request injects user identity — `req.auth().userId`
- **Webhooks** (via Svix): When a user is created/updated/deleted in Clerk, a signed webhook fires to sync the User document in MongoDB
- Webhook verification uses HMAC signature matching (Svix headers: `svix-id`, `svix-signature`, `svix-timestamp`)

### 8. 📊 My Activity Dashboard
- Cross-group view of all expenses where the user is either the payer or a split participant
- Uses MongoDB `$or` query on `paidBy` and `splits.userId`

---

## 🏆 Key USPs (Unique Selling Points)

| USP | What makes it special |
|-----|----------------------|
| **AI Bill Scan** | Photo → Gemini Vision → structured items JSON → drag-and-drop splits. No manual entry. |
| **Debt Simplification DSA** | Custom max-heap implementation minimizes settlement transactions — not just splitting equally |
| **Item-Level Splitting** | Split individual items in a bill to different people (not just the total) |
| **Invite-Code Joining** | Shareable short link/code — no need to add people manually by username |
| **Real-time Chat** | Full Socket.IO group chat with message persistence — not just expense tracking |
| **Webhook-based User Sync** | Clerk → Svix webhook → MongoDB sync, so user data stays consistent without polling |
| **Split Validation** | Server enforces split sum = total amount (with float tolerance), preventing data corruption |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Why we use it | Alternatives |
|---|---|---|
| **React 19** | Component-based UI, hooks for state, huge ecosystem | Vue.js, Svelte, Angular |
| **React Router v7** | Client-side routing, nested routes, `loader`/`action` patterns | TanStack Router, Next.js router |
| **Tailwind CSS v4** | Utility-first, rapid UI development, no context switching | Styled-components, CSS Modules, MUI |
| **Vite** | Blazing fast dev server (native ESM), fast HMR, optimized production builds | Create React App (deprecated), Webpack, Parcel |
| **Axios** | Promise-based HTTP client, interceptors for auth headers, cleaner API than `fetch` | Fetch API, SWR, React Query |
| **Socket.IO Client** | WebSocket abstraction with auto-reconnect and fallback polling | Native WebSocket, ws library |
| **Clerk React** | Drop-in auth UI + hooks (`useUser`, `useAuth`), handles tokens automatically | Firebase Auth, Supabase Auth, Auth0 |
| **Lucide React** | Lightweight, tree-shakable icon library | React Icons, FontAwesome, Heroicons |

### Backend
| Technology | Why we use it | Alternatives |
|---|---|---|
| **Node.js + Express 5** | Non-blocking I/O, same language as frontend (JS), massive npm ecosystem | Fastify, NestJS, Hono, Python/FastAPI |
| **MongoDB + Mongoose** | Flexible schema (great for evolving split structures), embedded documents (splits inside expenses), JSON-native | PostgreSQL + Prisma, MySQL, Supabase |
| **Socket.IO** | Room-based real-time messaging, handles fallback to long-polling, easy auth integration | WebSocket API, Pusher, Ably |
| **Clerk Express SDK** | Server-side session verification via `clerkMiddleware()`, single source of truth for auth | Passport.js, JWT (manual), NextAuth |
| **Cloudinary** | CDN-backed image storage + transformations, free tier, easy SDK | AWS S3 + CloudFront, Firebase Storage, UploadThing |
| **Google Gemini API** (`@google/genai`) | Multimodal (vision + text), `responseSchema` for structured JSON output, state-of-art OCR | OpenAI GPT-4o Vision, AWS Textract, Google Cloud Vision API |
| **Multer** | Multipart form-data parsing (file uploads), disk/memory storage strategies | Busboy, Formidable |
| **Zod** | Runtime schema validation + TypeScript-ready, used for Gemini response schemas | Joi, Yup, TypeBox |
| **Svix** | Webhook signature verification for Clerk events (HMAC-based, replay-attack resistant) | Manual HMAC verification, ngrok for testing |
| **nanoid** | Collision-resistant unique invite codes, URL-safe, smaller than UUID | UUID, cuid, crypto.randomBytes |
| **node-cron** | Scheduled background jobs (future: monthly summaries, reminders) | Agenda, Bull, cron |
| **nodemon** | Auto-restart dev server on file changes | ts-node-dev, Bun watch |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────┐       ┌──────────────────────────────────┐
│          CLIENT (Vite/React)    │       │        SERVER (Express 5)        │
│                                 │       │                                  │
│  Pages: GroupPage, AddExpense,  │◄─────►│  Routes:                        │
│  GroupChat, Dashboard, etc.     │ REST  │  /api/group, /api/expense,      │
│                                 │       │  /api/settle, /api/bill,        │
│  Auth: Clerk React              │       │  /api/message, /api/user        │
│  State: React Context           │       │                                  │
│  HTTP: Axios                    │       │  Middlewares:                    │
│  Realtime: Socket.IO-client     │◄─────►│  clerkMiddleware, multer        │
│                                 │WS/WSS │                                  │
└─────────────────────────────────┘       │  Socket.IO: Group chat rooms    │
                                          │                                  │
         ┌────────────────────────────────┤  Utilities:                     │
         │                               │  simplifyDebtsAlgo (max-heap)   │
         ▼                               └──────────┬───────────────────────┘
  ┌─────────────┐                                   │
  │   Clerk     │◄── Webhook (Svix)─────────────────┤
  │  (Auth)     │                                   │
  └─────────────┘                        ┌──────────▼───────────────────────┐
                                         │          MongoDB Atlas            │
  ┌─────────────┐                        │                                  │
  │ Cloudinary  │◄── Image Upload        │  Collections:                   │
  │  (CDN/CDN)  │                        │  groups, expenses, bills,       │
  └──────┬──────┘                        │  messages, settles, users       │
         │ URL                           └──────────────────────────────────┘
         ▼
  ┌─────────────┐
  │   Gemini    │◄── Image (base64) + Schema
  │  Vision AI  │──► Structured JSON (items, prices, total)
  └─────────────┘
```

---

## 🔑 API Routes Summary

| Domain | Method | Endpoint | What it does |
|--------|--------|----------|-------------|
| Group | POST | `/api/group/create` | Create group |
| Group | GET | `/api/group/my` | Get my groups |
| Group | GET | `/api/group/:groupId` | Get group by ID |
| Group | POST | `/api/group/join` | Join via invite code |
| Group | GET | `/api/group/invite/:inviteCode` | Preview group before joining |
| Group | POST | `/api/group/leave` | Leave group |
| Group | DELETE | `/api/group/delete` | Delete group (admin only) |
| Expense | POST | `/api/expense/create` | Add expense |
| Expense | GET | `/api/expense/group/:groupId` | Group expenses |
| Expense | GET | `/api/expense/my` | My expenses (cross-group) |
| Expense | DELETE | `/api/expense/delete` | Delete expense |
| Settle | POST | `/api/settle/create` | Record settlement |
| Settle | GET | `/api/settle/:groupId` | Get group settlements |
| Settle | DELETE | `/api/settle/undo/:settleId` | Undo settlement |
| Bill | POST | `/api/bill/scan` | Upload + AI-scan bill image |
| Bill | POST | `/api/bill/upload` | Confirm and save scanned bill |
| Message | GET | `/api/message/:groupId` | Get chat history |
| Auth | POST | `/clerk` | Clerk webhook (user sync) |

---

## 🧠 Deep-Dive Topics (Likely Interview Questions)

### Q: Explain the debt simplification algorithm.
> "I compute each user's **net balance** by summing what they paid and subtracting their share of all expenses (and accounting for settlements). Users with positive balance are creditors; negative are debtors. I use **two max-heaps** — one for creditors sorted by amount owed TO them, one for debtors sorted by amount they OWE. I greedily pair the largest creditor with the largest debtor: they transact for `min(creditor_amount, debtor_amount)`, and the remainder goes back into its respective heap. This guarantees the minimum number of transactions. Complexity is O(n log n)."

### Q: How does the AI bill scan work end-to-end?
> "User selects an image → Multer handles multipart upload to our server → we upload to Cloudinary (gets a CDN URL) → we fetch the image back as a base64 buffer → we send it to Gemini's vision model along with a JSON `responseSchema` defining `{totalAmount, items[{itemName, itemPrice, quantity}]}` → Gemini returns strictly-typed JSON → we send it back to the frontend where the user assigns items to group members → on confirm, we aggregate per-user totals and create both a `Bill` document (item-level) and an `Expense` document (for debt calculation)."

### Q: Why MongoDB over a relational DB here?
> "Expenses have a **variable-length splits array** that's always accessed together — a natural embedded document. The `simplifiedDebts` array in a Group is computed and stored together. MongoDB's flexible schema let me evolve these structures without migrations. If I needed strong referential integrity or complex analytics, PostgreSQL would be better. MongoDB's `$or`, `$all`, `$elemMatch` operators were sufficient for all my query patterns."

### Q: How does Clerk auth work on the backend?
> "`clerkMiddleware()` from `@clerk/express` validates the session JWT on every request. `req.auth().userId` gives me the authenticated user's Clerk ID. I use this Clerk user ID as a string (not MongoDB ObjectId) throughout the system — it's the foreign key linking users to groups, expenses, and splits. Clerk webhooks (verified via Svix HMAC) sync user profile changes to our MongoDB User collection."

### Q: Why Socket.IO for chat and not a simple polling approach?
> "WebSockets give **persistent bidirectional connections** — no polling overhead. Socket.IO adds room management (I auto-join users to all their group rooms on connect), fallback to long-polling for environments that block WebSockets, and automatic reconnection. The alternative would be **Server-Sent Events** (one-way, simpler) or pure polling (wasteful). Socket.IO's room abstraction maps perfectly to the group concept — I can broadcast to a group room without knowing who's connected."

### Q: How do you handle floating point rounding in splits?
> "Splits must sum to the total amount. I allow a tolerance of ±1 (₹1 or \$1) on the server side. In production, the correct approach is to work in the smallest currency unit (paise, cents) — integers have no floating point error. You can then distribute the ±1 rounding difference to one member (usually the first in the list)."

---

## 📁 Project Structure

```
Hisaab/
├── client/                    # React + Vite frontend
│   └── src/
│       ├── components/        # Dashboard, Navbar, GroupChat, etc.
│       ├── pages/             # AddExpense, GroupPage, SignIn, etc.
│       └── context/           # AuthContext (Clerk + app state)
│
└── server/                    # Express backend
    ├── controllers/           # bill, expense, group, message, settle, user
    ├── models/                # Bill, Expense, Group, Message, Settle, User
    ├── routes/                # RESTful routers per domain
    ├── middlewares/           # Clerk auth, Multer file upload
    ├── socket/                # Socket.IO server + room management
    ├── utilities/             # simplifyDebtsAlgo.js (max-heap DSA)
    ├── config/                # MongoDB connect, Cloudinary config
    └── Webhooks/              # Clerk webhook handler (Svix verification)
```
