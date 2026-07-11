
## Project Overview

Build an **interactive guessing game** where players are shown a piece of content — an image, a block of text, a code snippet, a voice clip, or a piece of artwork — and must decide whether it was **created by a human or by an AI**. After each guess, reveal the correct answer with a short explanation of what gave it away (or why it was genuinely hard to tell). Track scores, and maintain a **shared leaderboard** across all players.

**Target users:** anyone curious about how well they can spot AI-generated content — casual, replayable, a little addictive.

---

## Tech Stack

- **Frontend:** React with Tailwind CSS
- **Backend:** FastAPI (Python), REST API
- **Database, Auth & Storage:** Supabase (Postgres + Auth + Storage for media assets)
- **Deployment:** Vercel (frontend) + Supabase-hosted backend/DB

---

## Content Dataset (all five types)

This game lives or dies on the quality and honesty of its content set. Structure it as a `content_items` table so rounds can be served dynamically rather than hard-coded:

| Field | Notes |
|---|---|
| `id` | unique id |
| `type` | `image` \| `text` \| `code` \| `voice` \| `artwork` |
| `content` | text body, code body, or a storage URL for image/voice/artwork |
| `is_ai` | boolean — ground truth |
| `explanation` | 1–2 sentence writeup of the telltale sign (or why it's a close call), shown after the guess |
| `difficulty` | optional: easy / medium / hard, to allow difficulty-based rounds later |

**Sourcing guidance per type** (important — get this right or the game isn't trustworthy):
- **Text & code:** easiest to source responsibly — write/collect genuine human samples (real commit snippets, real short essays/comments with permission or from public-domain sources) alongside genuinely AI-generated samples from an LLM, clearly labeled.
- **Images & artwork:** use openly-licensed human artwork (e.g. public domain / CC0 collections) paired with AI-generated images from an image model, both properly labeled. Avoid using copyrighted human art without a clear license, and avoid attributing real artists' work incorrectly.
- **Voice clips:** pair open-licensed human speech samples with AI text-to-speech generated clips. Keep clips short (5–10 seconds) for fast rounds.
- Aim for a **balanced dataset** (roughly 50/50 human vs AI within each type) so scoring isn't skewed by guessing one option repeatedly.

---

## Frontend Pages

1. **Landing Page**
   - Explains the concept ("Can you tell what's real?"), shows the current top of the leaderboard as a teaser, CTA to play

2. **Login / Signup** (lightweight — needed to attach scores to a player identity for the leaderboard)
   - Email + password via Supabase Auth, or a simple display-name-only entry if you want zero-friction play (decide based on how serious the leaderboard should be)

3. **Game Screen**
   - Presents one round at a time: the content item (rendered appropriately per type — image/artwork shown large, text/code in a readable block with code syntax highlighting, voice clip with a play button and waveform-style UI)
   - Two clear choice buttons: **"Human"** / **"AI"**
   - After the player picks, immediately reveal:
     - Whether they were right or wrong (clear visual feedback — green/red)
     - The correct answer and the explanation text
     - Running score for the session
   - "Next Round" button advances; track a running streak within a session for bonus flavor
   - Optional: a round timer for an extra challenge mode

4. **Leaderboard Page**
   - Shared, all-players leaderboard: player name, best score / accuracy %, total rounds played
   - Sortable (by score, by accuracy)
   - Highlight the current player's own position

5. **Profile / Stats**
   - Personal history: total rounds played, accuracy by content type (e.g. "you're great at spotting AI text but struggle with AI artwork")

---

## Backend Requirements

- **Auth:** Supabase Auth (or lightweight anonymous session if going frictionless)
- **Data model (minimum):**
  - `users` (Supabase Auth managed, or a simple `players` table if anonymous)
  - `content_items` (as described above)
  - `rounds_played` (id, user_id, content_item_id, player_guess, was_correct, played_at)
  - `leaderboard` can be computed from `rounds_played` via an aggregation query/view rather than a separately maintained table
- **API endpoints:**
  - Get a random/next content item (excluding ones the player has already seen recently, if feasible)
  - Submit a guess → returns correct answer + explanation + updates score
  - Get leaderboard (aggregated scores/accuracy across players)
  - Get a player's personal stats
- **Validation:** prevent guessing on a round that's already been answered (no double-submission inflating scores); server should be the source of truth for correctness, never trust a client-computed "correct" flag

---

## Design & Visual Direction

- **Aesthetic:** playful but credible — this should feel like a legitimate, well-made trivia/guessing game, not a gimmick. Confident color palette, clear typography, generous use of the content area as the visual centerpiece.
- **Reveal moment:** make the "correct answer + explanation" reveal satisfying — a distinct color shift (green for correct, muted red for incorrect), a brief animation, the explanation text sliding/fading in rather than just appearing.
- **Content rendering per type:** code snippets should use proper monospace font + syntax highlighting; voice clips need an obviously playable control; images/artwork should be displayed large and unobstructed before the guess (no hints in filenames, metadata, or accidental labeling).
- **Leaderboard:** should feel a little competitive/fun — rank badges for top 3, smooth sorting animation.
- **Responsive:** works well on mobile, since this is the kind of game people play in short bursts.

---

## Non-Functional Requirements

- Fast round transitions — no long load between guessing and seeing the next item
- No spoilers: nothing in the UI (filenames, URLs, metadata) should hint at the answer before the guess is submitted
- Accessible: voice clips need a visible/obvious play control, images need alt text that doesn't give away the answer
- No broken buttons, no dead UI elements

---

## Deliverable / Definition of Done

- A deployed, working app where a player can log in (or start a session), get served rounds across all five content types, guess human/AI, see the correct answer with an explanation, and have their score tracked
- A shared leaderboard accurately reflects scores/accuracy across all players, computed server-side
- Dataset is balanced and each item's ground-truth label is accurate — this is the core trust requirement of the whole game
- No broken demo buttons, no dead links, no console errors
