# Module B (AI Security Advisor) UI — integration into the DevGuard shell

**From:** Module A — Project and Analysis Management (owner of the sidebar)  
**To:** Module B — AI Security Advisor

---

## 1. The decision (Case 1)

Your interface will **not** be a separate website. It will be **one page inside our Angular app**.

```
+--------------------------------------------------+
| DevGuard shell (owned by Module A)               |
+----------+---------------------------------------+
| SIDEBAR  |  MAIN AREA                            |
|          |                                       |
| Projects |  <- our pages                         |
| Analyses |  <- Module D's page                   |
| AI       |  <- YOUR page is shown here           |
+----------+---------------------------------------+
```

- We own the sidebar, the top bar and the routes.
- When the user clicks **AI**, your page replaces only the main area.
- While your page is active, **you lead**: your chat, your explanations, your reports.
- Your sidebar must never appear — we already have one.

This is a tab, not a new website. No full page reload.

---

## 2. What Module A will do

- Add the route `/ai` (entry page) and `/ai/:runId` (explanation for one analysis).
- Keep the sidebar visible at all times.
- Pass the selected `runId` to your page. From it we can resolve `scannerResultId` and check permissions.
- Let your page emit events back to us (for example "open the scan result for this run").

---

## 3. What you must change in your frontend

### 3.1 Deliver a page component, not a whole app

Give us an embeddable component, for example `AiAdvisorPageComponent`.

Do **not** give us your `AppComponent` with:

- your header,
- your sidebar,
- your footer,
- your own top-level `<router-outlet>` that covers the screen,
- your own login screen.

You may keep your standalone app for your own development, but the thing you hand us is the page only.

### 3.2 Accept an input from us

| Input | Meaning |
| --- | --- |
| `runId` | The analysis to explain. We prefer this. |
| `scannerResultId` (optional) | Only if you really need the raw scanner reference. Tell us if so. |

Prefer reading `runId` from the route param (`:runId`) or from an `@Input()`. Tell us which one you choose.

Opening `/ai` with no ID should show a friendly empty state (for example "Select an analysis to explain"), not an error.

### 3.3 Keep your navigation inside the main area

- Your internal pages must be **child routes** under `/ai`, e.g. `/ai/12/report`.
- Use **relative links** (`routerLink="report"`), not absolute links to `/` or to another host.
- Do **not** use `window.location.href`, `window.open`, or `<a href="...">` for internal navigation — that reloads the browser and destroys our shell.
- Do **not** register a catch-all `**` route in the code you give us. It would hijack our whole app.
- Simplest acceptable alternative: use tabs/steps with component state instead of child routes.

### 3.4 Scope your CSS

- Put your styles in the component's own style file.
- No global `body { ... }`, no `100vw`, no fixed-position bars that cover our sidebar.
- Your chat panel should scroll inside the main area, not move our whole page.
- Use our colour/spacing variables if available.

### 3.5 Use the same user session

- No second login screen, no separate user storage.
- Read the current user from the shared auth service we provide.
- Do not invent a new `X-User-Id` value or a second token store.

### 3.6 Emit events back to the shell

Examples of useful outputs:

| Event | When | What we do |
| --- | --- | --- |
| `openScan(runId)` | User clicks "see the raw result" | Navigate to `/analyses/:runId` |
| `reportReady(runId)` | A report was generated | Refresh badges/history if needed |
| `backToProjects()` | User clicks back | Navigate to `/projects` |

Use Angular `@Output()` or a shared navigation service — never direct DOM changes to our sidebar.

### 3.7 Streaming stays inside the page

If answers stream token by token, keep the stream in your component. Do not open a new window or navigate away. Show a loading state while waiting.

---

## 4. Who calls whom for data

- A owns access control and the run reference (`runId` → `scannerResultId`).
- B owns explanations, reports and conversations.

Agree with us on one of these two options:

1. **Recommended:** our shell calls your API with a service credential after checking that the user may see the run. We pass `scannerResultId` and the user context.
2. Your page calls your own API with the user's token, and you ask us (or a shared auth service) to confirm access to `runId` before generating anything.

Pick one and write it in your reply. Do not silently do both. Never ask the browser to send us a `scannerResultId` that we did not resolve — we must verify permission first.

---

## 5. Routes / redirection URL you must give us

In Case 1 you do **not** give us a full URL like `http://localhost:4202/ai`. You give us a **route pattern inside our app**:

| What we need from you | Example |
| --- | --- |
| Base path | `ai` |
| Detail path | `ai/:runId` |
| Parameter name | `runId` |
| Internal child routes | `ai/:runId/report`, `ai/:runId/chat`, etc. |
| Behaviour with no ID | Empty state / list of recent analyses |
| Example links | `/ai`, `/ai/12`, `/ai/12/report` |

Rules:

- No absolute URL in your links.
- No `window.location`.
- No hash-only navigation that breaks our router.
- If your current app uses a different prefix (for example `/advisor`), tell us — we can map it, but we need to know before we add the sidebar link.

---

## 6. What to send back to Module A

Please reply with this filled in:

| Item | Your answer |
| --- | --- |
| Component name / selector | `AiAdvisorPageComponent` / `app-ai-page` |
| Delivery form | source folder to copy **or** Angular library |
| Route prefix and child routes | |
| Input name (`runId` / `scannerResultId`) | |
| Output events | |
| Data option (shell proxy vs direct B API) | |
| Explanation API endpoint + sample request/response | |
| Streaming? (yes / no) | |
| CSS confirmation (no global styles) | yes / no |
| Example deep link | |

---

## 7. Acceptance checks

We will consider the integration done when:

1. Clicking **AI** in our sidebar shows your page without reloading the browser.
2. Our sidebar and top bar are still visible.
3. `/ai/12` opens your page for run 12.
4. Your internal navigation stays inside the main area.
5. Your styles do not change our header or sidebar.
6. No explanation is generated for a run the user cannot access.
