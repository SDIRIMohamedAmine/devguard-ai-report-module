# Embedding Module D's page: `<devguard-scans>`

Module D's page is one custom element. The host shell owns the URL, the router,
the header and the sidebar; the element only renders the content area.

## Load it from Module D (nothing to host on your side)

```html
<script type="module" src="http://100.107.155.89:8080/api/assets/devguard-scans.1.1.0.js"></script>
```

That one script registers `<devguard-scans>`. It loads nothing else: React and
all CSS are inside the file, there are no extra chunks, fonts or stylesheets.

| URL | Use |
|---|---|
| `http://100.107.155.89:8080/api/assets/devguard-scans.1.1.0.js` | Pinned build (recommended). Never changes; cached for a year. |
| `http://100.107.155.89:8080/api/assets/devguard-scans.js` | Always the current build. Revalidated on every load. |

Response headers:

```
Content-Type: application/javascript;charset=UTF-8
Access-Control-Allow-Origin: *
Cache-Control: max-age=31536000, public, immutable     (versioned URL)
```

No token is needed for the script. The scan data is still protected (see API access).

**Reachability:** `100.107.155.89` is a Tailscale address, so the *browser*
loading your shell must be on the DevGuard Tailscale network.

## Angular: add the script once

`src/index.html` of the shell:

```html
<script type="module" src="http://100.107.155.89:8080/api/assets/devguard-scans.1.1.0.js"></script>
```

Or load it only when the scans page opens:

```ts
// scans-loader.ts
let loading: Promise<void> | undefined;
export function loadDevguardScans(): Promise<void> {
  if (customElements.get('devguard-scans')) return Promise.resolve();
  return loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.type = 'module';
    s.src = 'http://100.107.155.89:8080/api/assets/devguard-scans.1.1.0.js';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Module D page could not be loaded'));
    document.head.appendChild(s);
  });
}
```

## Routes

| Path (relative to the prefix) | Page |
|---|---|
| `''` | List of scans: latest attempt of every Module A run |
| `:runId` | Report of that run (latest attempt) |
| `:runId?severity=CRITICAL` | Same report, filtered (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, `UNKNOWN`) |

- Route prefix: `scans`
- Param: `:runId` = Module A's `scanRunId` (digits)
- Example links: `scans`, `scans/12`, `scans/12?severity=CRITICAL`

```ts
{ path: 'scans', children: [
  { path: '', component: ScansPageComponent },
  { path: ':runId', component: ScansPageComponent },
]}
```

## Inputs

| Attribute | Property | Meaning |
|---|---|---|
| `run-id` | `runId` | Run to show; empty = list |
| `severity` | `severity` | Severity filter on the report |
| `api-base` | `apiBase` | Base of **your** backend's API (default `/api`, relative to your page) |
| `theme` | | `light` for the light palette (default dark) |
| `analysis-url` | `analysisUrl` | Link to the AI module's page for a finished scan, with `{scanId}` and `{runId}` placeholders, e.g. `/analysis/{scanId}`. Empty = no "AI analysis" button (new in 1.1.0) |

## Output: navigation requests

The element never reads or writes `window.location` or `history`. To move, it
fires a `devguard-navigate` event (bubbles, composed):

```js
detail = { path: '12', queryParams: { severity: 'CRITICAL' } }   // path '' = the list
```

`path` is relative to the route prefix. A `null` query value means "remove it".

## Output: open the AI analysis (1.1.0)

A finished run shows an **AI analysis ↗** button when `analysis-url` is set.
Clicking it fires `devguard-open-analysis` (bubbles, composed, **cancelable**):

```js
detail = { scanId: 'scan-007', runId: '12', url: '/analysis/scan-007' }
```

Call `event.preventDefault()` and route with your own router (Angular below);
if you don't, the browser simply follows `url`.

## Angular component

```ts
@Component({
  selector: 'app-scans-page',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<devguard-scans
      [runId]="runId()" [severity]="severity()" apiBase="/api"
      analysisUrl="/analysis/{scanId}"
      (devguard-navigate)="go($event)"
      (devguard-open-analysis)="openAnalysis($event)"></devguard-scans>`,
})
export class ScansPageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  runId = toSignal(this.route.paramMap.pipe(map(p => p.get('runId') ?? '')), { initialValue: '' });
  severity = toSignal(this.route.queryParamMap.pipe(map(q => q.get('severity') ?? '')), { initialValue: '' });

  go(e: Event) {
    const { path, queryParams } = (e as CustomEvent).detail;
    // Both child routes sit under 'scans': navigate relative to it, so the
    // shell's layout and sidebar stay. Null query values are dropped by Angular.
    this.router.navigate(path ? [path] : [], { relativeTo: this.route.parent, queryParams });
  }

  openAnalysis(e: Event) {
    e.preventDefault();                       // we route ourselves
    this.router.navigateByUrl((e as CustomEvent).detail.url);
  }
}
```

If you use the lazy loader above, call `loadDevguardScans()` in the component's
constructor; the element upgrades itself as soon as the script has loaded.

## API access: always through your backend

The element only calls URLs built from `apiBase`, relative to **your** page:

```
GET {apiBase}/contract/runs
GET {apiBase}/contract/runs/{runId}
```

With `apiBase="/api"` those are your backend's `/api/contract/**`. The browser
never calls `100.107.155.89` for data, only for the script file. Your backend
forwards `/api/contract/**` to `http://100.107.155.89:8080/api/contract/**`
and adds two headers (neither is ever sent to the browser):

| Header | Value |
|---|---|
| `X-Scanner-Token` | the shared DevGuard token |
| `X-User-Id` | id of the **logged-in user**, taken from their JWT on your side (same id you put in `userId` of the Kafka scan request) |

Module D returns only that user's runs. Without `X-User-Id` the list is empty
and every run answers 404. Never take `X-User-Id` from the browser request:
set it from the verified JWT, or any user could read anyone's scans.

## Layout and styles

- No header, no sidebar: content only, full width of its container.
- All styles are inside the element's shadow root. No global selectors, nothing
  leaks out, and the shell's CSS does not leak in.
- Body text uses the shell's font (`inherit`). Colors can be overridden from
  outside: `devguard-scans { --dg-bg: #fff; --dg-text: #222; }`.
- The only absolute links are NVD / Aqua advisory links, which open in a new tab.
