# Client Acquisition Tool — PRD

> **PRODUCT REQUIREMENTS DOCUMENT**
> AI-powered proposal, outreach, and client conversion system for a hybrid AI + Software Engineer

| | |
|---|---|
| **Product owner** | Haris Ahmed |
| **Version** | 1.0 |
| **Status** | Draft — Ready for Development |
| **Date** | May 2026 |
| **Prepared by** | Client Acquisition Agent (Claude) |

---

## 1. Overview

The Client Acquisition Tool is a browser-based, AI-powered application that helps Haris Ahmed consistently generate high-quality, personalized outreach content — proposals, cold DMs, follow-ups, and audit pitches — customized to his technical background and target client profile.

The tool eliminates the time cost of writing from scratch for each opportunity, ensures positioning stays consistent and senior-level, and makes high-volume outreach practical without sacrificing quality.

---

## 2. Problem Statement

### 2.1 The core bottleneck

Winning remote clients as a freelance AI + Software Engineer requires volume and quality simultaneously. Writing a strong, technical, personalized proposal for every Upwork job or LinkedIn target takes 20–40 minutes per message. At scale, this becomes the primary constraint on pipeline growth.

### 2.2 Current pain points

- Each proposal starts from scratch, even when the underlying structure is repeatable
- Generic proposals fail to showcase engineering depth — the key differentiator for Haris
- Follow-ups are either skipped (lost deals) or weak ("just checking in")
- No system exists to maintain consistent positioning across platforms and contexts
- Switching between Upwork, LinkedIn, Twitter, and email requires different tone/format each time

---

## 3. Goals & Success Metrics

### 3.1 Product goals

- Reduce time-to-proposal from 30 minutes to under 2 minutes
- Maintain consistent senior-engineer positioning across all outreach
- Generate copy that starts real technical conversations, not generic replies
- Support all major outreach scenarios from one unified interface

### 3.2 Success metrics

| Metric | Target | User value |
|---|---|---|
| Reply rate | Upwork proposal reply rate > 15% (industry avg: 5–8%) | More client conversations started per week |
| Time saved | < 2 min per output (vs. 30 min manual) | 10x outreach volume without extra hours |
| Conversion | 1 paid engagement per 10 proposals sent | Predictable pipeline growth |
| Retention | Daily active use across at least 3 modes | Becomes the default outreach workflow |

---

## 4. Target User

This is a single-user tool, purpose-built for Haris Ahmed. The profile is pre-loaded and fixed. The user is an experienced engineer actively seeking remote freelance or contract work — not a beginner looking for templates.

| | |
|---|---|
| **User** | Haris Ahmed — Associate AI Engineer at VANAR, Lahore |
| **Skills** | FastAPI, LangChain, RAG, LLM orchestration, Stripe, React, Node.js, Docker |
| **Targets** | Seed-stage SaaS founders, AI startups, CTOs with prototype-to-production problems |
| **Platforms** | Upwork, LinkedIn, Twitter/X, cold email, Slack communities |

---

## 5. User Stories

| # | As a... | I want to... | So that... |
|---|---|---|---|
| US-1 | a freelance engineer targeting Upwork | paste a job description and get a ready-to-send proposal in under 2 minutes | I save hours per week and apply to more jobs |
| US-2 | an engineer doing cold outreach on LinkedIn | generate a peer-to-peer DM that references something specific about the target | I start real conversations instead of getting ignored |
| US-3 | a freelancer who sent a proposal 5 days ago with no reply | get a value-added follow-up that doesn't feel desperate | I re-engage the prospect without damaging my positioning |
| US-4 | an engineer who spotted a broken stack in a prospect's product | generate a technical audit pitch that offers immediate value | I convert cold observations into paid audit engagements |
| US-5 | a user who generated a proposal | copy it to clipboard in one click | I can paste it directly without reformatting |

---

## 6. Feature Specifications

### 6.1 Proposal Generator

The core mode. The user pastes a job description or client brief and selects their platform and preferred tone. The system calls the Claude API with a structured prompt that includes Haris's full engineering background, real project references, and strict output rules.

Output rules enforced by the prompt:

- **Hook** — opens by mirroring the client's real technical problem
- **Insight** — includes one architectural observation the client likely hasn't considered
- **Proof** — references one or two of Haris's real shipped systems (Hard Talk, Fitmeal, video pipeline, Stripe billing)
- **CTA** — low-friction close: a 20-min call or small paid audit, not a full commitment
- **Length** — 150–220 words, no filler, no generic openers

### 6.2 Cold DM Generator

Generates a short (60–100 word) peer-to-peer message for LinkedIn, Twitter/X, email, or Slack. The user describes who they're targeting and picks a goal (start a conversation, get a call, offer a free audit).

Prohibited patterns enforced by prompt:

- "I came across your profile"
- "I'd love to help"
- "I'm reaching out because"

The output sounds like an engineer noticing a problem — not a freelancer hunting for work.

### 6.3 Follow-up Generator

The user briefly describes their original message and the context (how long ago, what the prospect was building). The system generates a follow-up that leads with a new technical insight — never "just checking in". Ends with one soft re-open question.

### 6.4 Audit Pitch Generator

The user describes a prospect's stack and stated problem. The system generates a short pitch (120–160 words) that names a specific technical bottleneck, offers a paid audit ($200–$500) as the next step, and references a relevant project from Haris's background.

This mode positions Haris as a senior engineer who spotted a problem — not a salesperson pitching services.

### 6.5 One-click copy

Every generated output has a copy-to-clipboard button. On click: the full text is copied and the button label changes to "Copied" for 2 seconds, then resets. No manual selection required.

---

## 7. Technical Architecture

### 7.1 Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | Single-file HTML + vanilla JS (artifact/widget) | No build step, instant deployment, works in Claude.ai |
| AI engine | Anthropic Claude API — `claude-sonnet-4-20250514` | State-of-the-art output quality, streaming-capable |
| Auth | API key injected by Claude.ai environment | No auth UI required — handled by platform |
| State | In-memory JS variables only (no localStorage) | Stateless per session, no persistence needed |
| Styling | CSS variables from host design system | Auto-adapts to light/dark mode, consistent with UI |

### 7.2 API call structure

Each generation triggers a single `POST` to `https://api.anthropic.com/v1/messages` with:

- `model`: `claude-sonnet-4-20250514`
- `max_tokens`: `1000`
- `messages`: single user turn containing the full structured prompt

The prompt is assembled client-side by injecting the static profile constant and user-provided inputs into a mode-specific template. No conversation history is maintained between generations.

### 7.3 Prompt architecture

Each mode has a dedicated prompt template with four sections:

| Section | Contents |
|---|---|
| `PROFILE` | Haris's full background — role, projects, stack, achievements, metrics |
| `TASK` | What to generate (proposal / DM / follow-up / audit pitch) |
| `CONTEXT` | User inputs for that specific generation (job description, target description, etc.) |
| `RULES` | Hard constraints on length, tone, forbidden phrases, required structural elements |

The `PROFILE` section is a constant — never modified per generation. The `RULES` section is per-mode and non-negotiable.

---

## 8. UI / UX Specification

### 8.1 Layout

Single-panel interface. No sidebar, no modal. Tab bar at the top switches between the four modes. All inputs and outputs are vertically stacked within the active tab. No horizontal scrolling. No nested scroll containers.

### 8.2 Tab navigation

Four tabs: Proposal, Cold DM, Follow-up, Audit pitch. Each tab is independent — switching tabs does not clear or affect other tabs' state. Active tab is visually distinguished with background fill and border.

### 8.3 Input fields

- Textarea fields: resizable, minimum 70–90px height, 13px font
- Select dropdowns: platform, tone, and goal options
- No required-field validation UI — `alert()` on empty submission

### 8.4 Generation flow

On generate button click:

1. Button disables immediately (prevents double-submit)
2. Animated loading indicator appears (three pulsing dots + status label)
3. Output box is hidden during generation
4. On completion: loading hides, output box appears with generated text
5. Button re-enables

### 8.5 Output display

Output is displayed in a `pre`-style block with `white-space: pre-wrap` to preserve line breaks from the model. A header row above the output contains the output label (left) and copy button (right).

### 8.6 Accessibility

A visually hidden `h2` provides a screen-reader summary of the tool. All icon-only buttons have `aria-label` attributes. Decorative icons carry `aria-hidden="true"`. Focus states are preserved on all interactive elements.

---

## 9. Out of Scope (v1.0)

- User authentication or multi-user support
- Persistent history of generated outputs across sessions
- Direct integration with Upwork, LinkedIn, or email APIs
- Analytics dashboard (proposals sent, replies received)
- Profile editing UI — profile is hardcoded in the prompt constant
- Mobile-optimized layout — designed for desktop browser
- Streaming output (token-by-token) — full response rendered on completion

---

## 10. Future Roadmap

### v1.1 — Output history

Store generated outputs in-session with timestamps. Allow the user to browse, compare, and re-copy previous outputs within the same session without regenerating.

### v1.2 — Profile editor

Allow the user to update their profile, skills, and project list through a settings panel — eliminating the need to edit the hardcoded constant.

### v1.3 — Multi-profile support

Support switching between the AI Engineer profile and the SWE profile — enabling the user to generate context-appropriate proposals depending on which resume they are targeting a role with.

### v1.4 — Platform formatter

Auto-format generated outputs for specific platforms: strip line breaks for Twitter DMs, add subject line for email, apply character limits for Upwork (5,000 characters max). Currently handled manually by the user.

### v2.0 — Analytics & pipeline tracker

Track which proposals were sent, replies received, and conversion outcomes. Surface insights: which mode generates the most replies, which tone outperforms, which platform converts best.

---

## 11. Constraints & Assumptions

- The tool runs inside the Claude.ai artifact environment — no external hosting required for v1.0
- API key injection is handled by the Claude.ai platform — no user-facing key management
- The user has a Pro or higher Claude.ai subscription enabling artifact API access
- `localStorage` and `sessionStorage` are unavailable in the artifact sandbox — all state is in-memory
- External CDN resources (if any) must load from the CSP allowlist: `cdnjs.cloudflare.com`, `esm.sh`, `cdn.jsdelivr.net`, `unpkg.com`
- Output quality depends on Claude Sonnet 4 API — model changes may require prompt tuning

---

## 12. Risks & Mitigations

| Risk | Description | Mitigation |
|---|---|---|
| Prompt drift | Model updates change output quality or format | Pin to `claude-sonnet-4-20250514`; re-test on model changes |
| Generic output | Generated proposals read as AI-written | Strict prompt rules + real project references enforce specificity |
| Rate limiting | API limits hit during high-volume outreach sessions | Each generation is a single call; not expected to hit limits in normal use |
| Stale profile | Haris's background changes but prompt is not updated | v1.2 profile editor addresses this; manual update in v1.0 |

---

## Sign-off

This PRD defines the complete requirements for Client Acquisition Tool v1.0. The v1.0 implementation is complete and live as an interactive Claude artifact. All four modes are functional and tested.

| | |
|---|---|
| **Product owner** | Haris Ahmed |
| **Status** | v1.0 shipped — May 2026 |
| **Next review** | After 30 days of active use (June 2026) |