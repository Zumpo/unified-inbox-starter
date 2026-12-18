# Zumpo Unified Inbox Starter

An open-source, keyboard-first **Next.js 15 App Router** shared inbox for **Instagram DMs & Comment-to-DM, WhatsApp (`ctwa_clid` ad leads), Telegram, Facebook Messenger, Google Business Reviews, X DMs, and LinkedIn** -- powered by the official [`@zumpo/sdk`](https://github.com/Zumpo/zumpo-sdk-ts).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FZumpo%2Funified-inbox-starter&env=ZUMPO_API_KEY,ZUMPO_PROFILE_ID,ZUMPO_CRM_ACCOUNT_ID,INBOX_PASSCODE&envDescription=Leave%20ZUMPO_API_KEY%20blank%20to%20boot%20in%20interactive%20Demo%20Mode%2C%20or%20paste%20your%20sk_%20key%20for%20live%20multi-channel%20messaging.&project-name=zumpo-unified-inbox&repository-name=zumpo-unified-inbox)

---

## Why This Starter Exists

Most inbox templates ship bare text lists with no attribution, no keyboard triage, and no path to CRM. **Zumpo Unified Inbox Starter** ships a desktop-class 3-pane workspace modeled on Front and Linear Inbox:

- **3-Pane Obsidian Dark + High-Contrast Light Theme** -- `1px` hairlines, `Geist` + `JetBrains Mono`, `tabular-nums` SLA timers, and instant theme toggle.
- **First-Class Interactive Demo Mode** -- Boots immediately without an API key using 8 multi-channel threads (Instagram Comment-to-DM lead, Click-to-WhatsApp `ctwa_clid` buyer, Telegram VIP webhook ticket, Google Business 5-star review, LinkedIn enterprise lead, Facebook Messenger DTC inquiry, X developer DM, and resolved history). Sending replies, private notes, AI reply drafts, reactions, filters, keyboard navigation, and CRM sync all work client-side out of the box.
- **Attribution Context Cards** -- Surfaces Instagram Comment-to-DM source post + trigger keyword (`PRICING`), Click-to-WhatsApp `ctwa_clid` + campaign/ad-set metadata, and Google Business star rating cards directly inside the thread.
- **One-Click AI Reply Suggestions** -- Calls `inbox.suggestInboxReply` with selectable tone (`friendly`, `professional`, `concise`) and drops the draft straight into the composer.
- **Rich Composer with Macros & Private Notes** -- Type `/pricing`, `/demo`, `/handoff`, or `/docs` for instant macro expansion, switch to amber-highlighted **Private Note** mode for internal handoffs, and press `Cmd+Enter` to send.
- **Collapsible Contact & CRM Inspector** -- Inspect click IDs and UTMs, edit tags inline, view channel history, and push leads straight to **Zumpo Contacts** + your connected **HubSpot / Salesforce / Pipedrive / GoHighLevel CRM** in one click.
- **Optional Team Passcode Guard** -- Set `INBOX_PASSCODE` to lock all API routes and the UI behind a constant-time (`crypto.timingSafeEqual`) HMAC-signed HttpOnly session cookie.

---

## Quick Start (30 Seconds)

### 1. Run in Interactive Demo Mode (No API Key Required)

```bash
git clone https://github.com/Zumpo/unified-inbox-starter.git
cd unified-inbox-starter
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). You will immediately see the 8-thread multi-channel demo workspace with the subtle `"Demo Mode - Add ZUMPO_API_KEY for live inbox"` indicator in the top bar.

### 2. Connect Your Live Multi-Channel Inbox

Copy `.env.example` to `.env.local` and add your live Zumpo API key:

```bash
cp .env.example .env.local
```

```env
ZUMPO_API_KEY=sk_live_your_key_here
ZUMPO_BASE_URL=https://api.zumpo.io/v1

# Optional: scope inbox queries & contact sync to a specific Zumpo Profile
ZUMPO_PROFILE_ID=

# Optional: also push synced leads directly into your connected HubSpot/Salesforce/Pipedrive account
ZUMPO_CRM_ACCOUNT_ID=

# Optional: protect this deployment with a shared team passcode
INBOX_PASSCODE=
```

Restart `pnpm dev` and the app automatically switches to **Live Mode**, reading and replying across every social and messaging account connected to your Zumpo workspace.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `J` / `K` | Move to next / previous conversation |
| `/` | Focus instant thread & `ctwa_clid` search |
| `R` | Focus reply composer |
| `Cmd + Enter` | Send reply or save private note |
| `E` | Resolve or reopen active conversation |
| `I` | Toggle Contact & CRM inspector drawer |
| `?` | Open keyboard shortcuts cheatsheet |
| `Esc` | Dismiss modal or clear search focus |

---

## Architecture & Verified `@zumpo/sdk` Methods

All Zumpo API credentials stay strictly on the server inside Next.js 15 App Router Route Handlers. The browser never sees `ZUMPO_API_KEY`.

| Route Handler | `@zumpo/sdk` Method | Purpose |
| --- | --- | --- |
| `GET /api/conversations` | `inbox.listInboxConversations` | Fetch live multi-channel conversation queue |
| `GET /api/conversations/[id]/messages` | `inbox.getInboxConversationMessages` | Load chronological thread history |
| `POST /api/conversations/[id]/messages` | `inbox.sendInboxMessage` | Deliver outbound reply to the native channel |
| `POST /api/conversations/[id]/suggest` | `inbox.suggestInboxReply` | Generate tone-aware AI reply draft |
| `POST /api/conversations/[id]/actions` | `inbox.markConversationRead` | Mark conversation read on provider |
| `POST /api/conversations/[id]/actions` | `inbox.updateInboxConversation` | Archive / resolve or reopen thread |
| `POST /api/conversations/[id]/actions` | `inbox.addMessageReaction` | Add emoji reaction to a thread message |
| `POST /api/crm/sync` | `contacts.createContact`, `crm.createCrmContact` | Sync contact + `ctwa_clid` / UTM attribution to Zumpo Contacts & connected CRM |
| `GET/POST/DELETE /api/auth` | Built-in `crypto.timingSafeEqual` | Optional `INBOX_PASSCODE` team gate |

---

## Pricing & Account Limits

- **First 2 connected accounts are free permanently** on [Zumpo](https://zumpo.io) -- ideal for running this inbox for your own brand or indie product at $0/mo.
- **Live X (Twitter) publishing is billed separately** based on X API volume.
- Paid plans unlock additional connected accounts, multi-client agency profiles, and higher API throughput.

---

## Related Resources

- **Official SDK**: [`@zumpo/sdk`](https://github.com/Zumpo/zumpo-sdk-ts)
- **MCP Growth Playbooks**: [`Zumpo/mcp-growth-playbooks`](https://github.com/Zumpo/mcp-growth-playbooks)
- **Hosted MCP Config Generator**: [zumpo.io/tools/mcp-config-generator](https://zumpo.io/tools/mcp-config-generator)
- **API Documentation**: [docs.zumpo.io](https://docs.zumpo.io)

## License

MIT -- see [LICENSE](./LICENSE).
