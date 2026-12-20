# Pancakes & Peaches — Product & Technical Specification

> **A private digital memory book for two people.**  
> A place to remember where we went, when we went, what happened, and where the photographs from that day live.

| Field | Decision |
|---|---|
| Product | **Pancakes & Peaches** |
| Domain | `pancakes-peaches.in` |
| Application URL | `https://app.pancakes-peaches.in` |
| Product descriptor | Our Story — a private relationship diary |
| Users | Exactly two authorized Google accounts |
| Platform | Responsive web application |
| Database | PostgreSQL hosted on Neon (Free initially) |
| ORM | Prisma |
| Photo source | Google Photos shared albums, managed manually by the two users |
| Photo storage in this app | **None** — no photo copies, object storage, or image-import pipeline |
| Architecture | Next.js modular monolith |

---

## 1. Product vision

Pancakes & Peaches is a private, shared relationship diary. It combines the intimacy of a personal journal with the geography of a travel log. It records the dates, places, stories, plans, milestones, and links to the Google Photos albums that contain the photographs from each outing.

The application helps the two users:

- Record past dates, outings, trips, milestones, and small moments.
- Record one or more places visited during an outing.
- Preserve each visit as a separate memory, even when the same place is visited repeatedly.
- Write stories, notes, captions, and details they might otherwise forget.
- Link each memory to its corresponding Google Photos shared album.
- Browse memories chronologically or geographically.
- Filter memories by date range and status.
- Plan future dates and places to visit.
- Revisit their story over months and years.

This is not a social network, public travel guide, generic calendar, photo-hosting service, or business dashboard. It is a private keepsake.

### Product promise

**A little place to keep all the places, days, and moments that belong to us.**

### Experience principles

1. **Memory first:** dates, places, stories, and personal details are the core content.
2. **Personal, not performative:** no public profiles, followers, likes, feeds, or social engagement mechanics.
3. **Warm and timeless:** the interface should feel like a carefully kept travel journal.
4. **Easy to maintain:** recording a memory should take only a few minutes.
5. **Shared ownership:** both authorized users can contribute to the same diary.
6. **Quiet delight:** subtle transitions and thoughtful details, not decoration everywhere.
7. **Privacy by default:** the application is restricted to two allowlisted accounts. Google Photos album access is separately restricted through Google Photos sharing settings.
8. **Google Photos remains the photo source of truth:** the application stores album references, not duplicate image files.

---

## 2. Users, authentication, and authorization

### 2.1 Authorized users

There are exactly two authorized people:

- User A — the Peach account.
- User B — the Pancake account.

The application must not offer public registration, invitations, or self-service account creation. The two permitted email addresses are configured only on the server.

Example environment configuration:

```env
ALLOWED_EMAILS=user-one@example.com,user-two@example.com
```

Do not commit real email addresses to source control or expose the allowlist to the browser.

### 2.2 Sign-in flow

1. The user chooses **Continue with Google**.
2. Google authenticates the account.
3. The authentication layer validates the Google identity, including the stable subject identifier and verified email claim.
4. The server normalizes the email and checks it against the two-account allowlist.
5. Only an allowlisted account receives an application session.
6. All other accounts are rejected with a calm, non-revealing message.

Use Google sign-in for identity only. Do not request Google Photos API scopes for the MVP because the application is not using the Photos Picker API.

### 2.3 Authorization requirements

- Enforce authorization on every protected server-rendered page, route handler, server action, and data operation.
- Never rely on hiding UI controls or client-side route guards as the security boundary.
- Validate the session on every protected request.
- Enforce access to the shared diary on reads, creates, updates, and deletes.
- Both users can create, view, edit, and delete shared diary entries.
- Record the creator and last editor of each memory.
- Use secure, HTTP-only, same-site session cookies through a maintained authentication library.
- Validate OAuth state and redirect URIs.
- Provide logout and handle expired or revoked sessions.
- Rate-limit authentication and sensitive operations.
- Never reveal the allowlisted addresses to unauthorized visitors.

### 2.4 Two distinct privacy boundaries

The application and Google Photos are separate services with separate permissions:

**Application boundary**
- Only the two allowlisted Google accounts can sign in.
- Every application API verifies the authenticated user and their membership in the shared diary.
- A third party cannot access diary records by guessing an ID or calling an endpoint directly.

**Google Photos boundary**
- Each shared album is created and managed in Google Photos.
- Invite the other person's Google account directly to the album.
- Keep **Link sharing OFF**. Do not treat an album URL as a secret or as an authorization mechanism.
- Enable collaboration only if both people should be able to add photographs to the album.
- The album owner should periodically review the album's members.
- Opening an album requires the visitor to be signed into a Google account that has been invited to that album.
- The application cannot verify or enforce Google Photos album membership. Google Photos enforces it.
- Removing someone from an album does not delete photos they previously downloaded or copied.

The application must not claim that its two-account allowlist automatically protects Google Photos albums. Both permission systems must be configured correctly.

---

## 3. Information architecture

### Main navigation

| Destination | Purpose |
|---|---|
| **Our Story** | Chronological timeline of completed memories |
| **Our Map** | Map of visited and planned places |
| **Photographs** | Index of memories that have Google Photos albums; opens the albums in Google Photos |
| **Our Plans** | Upcoming dates and places to visit |
| **Little Things** | Optional milestones and notes not tied to a specific outing |

A persistent **Add a memory** action should be easy to find without dominating the interface.

### Global controls

- Date-range filter.
- Search memories by title, place, description, and note text.
- Completed/planned status filter.
- User avatar/menu with account and logout actions.
- Responsive navigation: compact top or side navigation on desktop; bottom navigation or compact menu on mobile.

Do not make the application feel like an admin dashboard.

---

## 4. Core features

## 4.1 Our Story — chronological timeline

The home experience is the relationship's story in chronological order.

Each memory preview should show:

- Event date.
- Title.
- Place names, if any.
- A short excerpt from the story.
- A subtle indication that a Google Photos album is linked, if one exists.
- A restrained visual treatment for milestones or special entries.

### Timeline behavior

- Default to newest completed memory first, with an option to browse from the beginning.
- Group entries by year and month.
- Support date-range filtering.
- Clicking a memory opens its full detail page.
- Show an inviting empty state when there are no memories.
- Do not manufacture content or display fake statistics.

### Visual consequence of the no-copy photo decision

The application does not have permission or a supported API mechanism to fetch and embed the contents or cover image of a manually created Google Photos shared album. Therefore:

- Do not promise an in-app photo thumbnail, album preview, or synchronized photo grid.
- Do not use a Google Photos album URL as an `<img>` source.
- A memory card can use typography, date, place, a subtle album indicator, and the Pancake/Peach visual language instead of a photo thumbnail.
- The **Open album in Google Photos** action is the supported photo-viewing handoff.
- Do not make the UI look broken when no photo thumbnail exists; the absence of an embedded photo is an intentional product decision.

## 4.2 Add or edit a memory

This is the most important workflow. It should feel like writing a page in a journal, not completing a database form.

### Memory fields

| Field | Required? | Notes |
|---|---:|---|
| Title | Yes | Short, personal title |
| Event date | Yes | Date the outing happened or is planned |
| Status | Yes | `PLANNED` or `COMPLETED` |
| Description/story | No | What happened and why it mattered |
| Start time | No | Optional local time |
| Locations | No | One or more places |
| Google Photos album URL | No | Link to the corresponding invite-only shared album |
| Notes | No | Extra details or observations |
| Tags | No | Optional labels such as beach, café, trip, anniversary |

There is no photo upload field and no photo import workflow in the MVP.

### Suggested creation flow

#### A. When

- Choose the event date.
- Choose **Completed** or **Planned**.
- Optionally record a time.
- Planned entries appear in Our Plans and on the map with a distinct visual treatment.

#### B. Where

- Search for a place using Google Places.
- Show matching place suggestions.
- On selection, save the place name, formatted address, coordinates, and Google Place ID when available.
- Show a map preview.
- Allow a user to adjust a pin when necessary.
- Allow multiple locations for one outing.
- Allow reordering locations to represent the sequence of the day.
- Allow a manually placed pin when a place cannot be found through search.
- A memory can be saved without a location.

#### C. Google Photos album

The user creates and manages the shared album manually in Google Photos. The application only records the album URL.

Suggested instructions in the editor:

1. Create a new shared album in Google Photos for this outing.
2. Give it a recognizable title, ideally matching the memory title and date.
3. Invite the other person's Google account directly.
4. Keep Link sharing turned off.
5. If both people should contribute, allow collaboration/additions.
6. Add the selected photographs to the album.
7. Copy the album URL and paste it into the memory.
8. Use **Open album in Google Photos** to revisit the album later.

The application may validate that the pasted value is an HTTPS URL on an expected Google Photos domain, but it cannot verify that the album exists, that it is invite-only, or that the other user has access. Do not claim otherwise.

Store the URL as a reference. Do not fetch the album page server-side, scrape it, extract image URLs, or attempt to bypass Google Photos access controls.

#### D. The story

Provide a comfortable writing area with optional prompts:

- What did we do?
- What made this day special?
- What was our favourite moment?
- Is there a little detail we might forget?

Do not force users to answer a questionnaire.

#### E. Save

- Primary action: **Save this memory** or **Save our plan**, depending on status.
- Show a clear success state.
- Return to the memory detail or timeline.
- Prevent accidental duplicate submissions.
- Save the memory even if the album URL is omitted.

### Editing and deletion

- Both users can edit entries.
- Confirm destructive deletion.
- Deleting a memory deletes its application metadata and album URL reference only. It must **never** delete the Google Photos album or its photographs.
- Prefer a recoverable soft-delete or trash period before permanent deletion.
- Explain clearly that deleting a memory from this app does not remove its Google Photos album.

## 4.3 Multiple locations per memory

One outing may include a café, a beach, a walk, and a restaurant. Model locations as child records of a memory.

Each location supports:

- Place name.
- Address.
- Latitude and longitude.
- Google Place ID, when available.
- Visit order.
- Optional note.
- Optional arrival time.

On the memory detail page, show locations in visit order. On the map, locations belonging to the same outing can be connected by a restrained route line. Do not infer that the users travelled directly between two places.

### The same place on more than one date

Each visit belongs to its own memory. Never merge multiple visits into one record.

- Prefer Google Place ID to group repeated visits.
- For manually placed pins, group only when they represent the same saved location, not merely nearby coordinates.
- Nearby but different places remain separate.
- Map clustering handles visual density; it is not the same as grouping repeat visits.

## 4.4 Our Map

The map is a geographical index of the diary.

### Requirements

- Show pins for completed memories with locations.
- Show planned locations using a visually distinct pin style.
- Filter by date range and status.
- Fit the map to currently visible results.
- Cluster pins when many locations are close together.
- A place with one matching visit opens a compact memory preview.
- A place with multiple matching visits opens a place preview listing those visits so the user chooses which memory to open.
- Multiple locations from one outing should be visually associated.
- Provide an accessible list alternative to the map.

### Pin preview

Show memory title, event date, place name, a short excerpt, and an action to open the memory. If the memory has a Google Photos album URL, show an **Open album in Google Photos** action. Do not show a photo thumbnail sourced from the album.

### Repeated-place preview

Show:

- Place name.
- Number of visits in the currently filtered results.
- Visits, newest first.
- Event date, memory title, and completed/planned status for each visit.
- An action to open each memory.

Apply current date and status filters before deciding whether there is one visit or multiple visits. On mobile, use a bottom sheet for pin and repeated-place details.

### Map privacy

- Do not publish the map or diary data publicly.
- Load map content only for authenticated, authorized users.
- Do not expose private diary data in map URLs or client-side logs.
- Do not show a user's current location unless a future feature explicitly needs it and the user grants permission.

## 4.5 Google Photos shared-album workflow

### Product decision

Google Photos is the only photo library for this product. Pancakes & Peaches stores **a shared-album URL and descriptive metadata**, not the photographs themselves.

The two users use Google Photos' own sharing features to create one album per outing and invite each other directly. Link sharing remains disabled.

### Supported experience

- Create an album manually in Google Photos.
- Invite the other person by their Google account.
- Add one photograph, three photographs, or more, as desired.
- Paste the shared album URL into the corresponding memory.
- Open the album from the memory detail page.
- Edit or replace the URL if the album changes.
- Remove the URL from the memory without affecting the Google Photos album.

### Explicit limitations

The current public Google Photos API does not provide the persistent, general-purpose access needed to read the contents of arbitrary user-created shared albums or Partner Sharing libraries as an in-app gallery. The Picker API is for user-mediated selection and does not provide a permanent image-hosting URL. This product deliberately does not use Picker because the chosen workflow does not copy selected images into the application.

Consequently, Pancakes & Peaches cannot reliably:

- Render the album's photographs inside its own timeline or gallery.
- Fetch a shared album's cover image or photo thumbnails.
- Synchronize additions/removals made in Google Photos.
- Verify album membership or whether link sharing is enabled.
- Guarantee that an album URL opens for someone who has not been invited.

Do not scrape Google Photos pages, use undocumented/private endpoints, or depend on temporary media URLs. The album link is a navigation handoff to Google Photos, not an embedded gallery.

### Partner Sharing versus shared albums

Google Photos Partner Sharing is useful for automatically sharing eligible photos between the two people inside Google Photos. It does not grant Pancakes & Peaches API access to that shared library. For the diary workflow, create a distinct shared album for each outing and invite the other person directly.

### Album URL handling

- Store the URL in a nullable `googlePhotosAlbumUrl` field on the memory.
- Accept only HTTPS URLs from the Google Photos domains confirmed during implementation.
- Do not assume URL validation means the album is private or that the user has permission.
- Open external albums in a new browser tab/window with safe external-link attributes.
- Label the action clearly: **Open album in Google Photos**.
- If no album URL exists, omit the action and show a gentle empty state.

## 4.6 Photographs — album index

The Photographs section is an index of memories with linked Google Photos albums, not a gallery that embeds the images.

It should:

- List memories that have a Google Photos album URL.
- Group entries by year/month or memory date.
- Show the memory title, date, locations, and optional story excerpt.
- Provide a clear **Open album in Google Photos** action.
- Filter by date range and search by memory title/place.
- Indicate when a memory has no linked album.

Do not render fake photo thumbnails or imply that photos are synchronized into the app. The visual treatment can remain editorial and attractive using typography, dates, location details, subtle album motifs, and the Pancake/Peach illustrations.

## 4.7 Our Plans — future dates

Planned entries use the same memory model with `PLANNED` status.

Users can record:

- Proposed date.
- One or more intended places.
- Why they want to go.
- A small note or idea.
- Optional external reference links if needed later.

### Planned-to-completed transition

After the outing:

- Change status to `COMPLETED`.
- Update the actual event date if it changed.
- Add or correct visited locations.
- Create the Google Photos shared album manually and paste its URL.
- Write the story and notes.

Do not automatically mark a plan completed merely because its date has passed.

### Planning details

- Show upcoming plans chronologically.
- Support date changes and cancellation.
- Do not require calendar integration for the MVP.

## 4.8 Little Things

A lightweight place for meaningful items not necessarily tied to an outing:

- Relationship milestones.
- Small notes.
- Anniversaries.
- Letters to each other.
- Things to remember.
- Favourite shared traditions.

Keep this secondary; it must not delay the core diary, map, and plans.

---

## 5. Filtering, search, and browsing

### Date filter

- All time.
- This year.
- Previous year.
- Custom start and end date.

### Status filter

- All.
- Completed.
- Planned.

### Search

Search across memory title, place name, address, description, notes, and tags.

### Filter behavior

- Show active filters clearly and provide a one-click clear action.
- Preserve filters between relevant views where practical.
- Use event date, not creation date, for diary filtering.
- Treat start and end dates consistently as inclusive dates in the diary timezone.
- When a place matches multiple memories, show each matching date.

---

## 6. Visual direction

## 6.1 Overall feeling

The interface should feel like a carefully kept travel journal or a beautiful independent print publication:

- Romantic without being childish.
- Nostalgic without looking cluttered or old-fashioned.
- Elegant without becoming cold or corporate.
- Personal without cliché hearts and generic love quotes.
- Emotionally rich because of real stories, dates, and places—not generic decoration.

**The memories provide the emotion. The interface gives them room.**

### Avoid

- Generic purple/blue/pink gradients.
- Glassmorphism on every surface.
- Excessive floating blobs or glow effects.
- Repeated oversized rounded cards.
- Random hearts on every screen.
- Generic AI-generated couple illustrations.
- Unnecessary charts, counters, and dashboards.
- Huge hero headings that push memories below the fold.
- Over-animated page transitions.
- Fake photo thumbnails or simulated Google Photos content.

## 6.2 Art direction: The Keepsake Journal

### Colour palette

| Token | Suggested colour | Use |
|---|---|---|
| Paper | `#F5F0E8` | Main background |
| Warm sand | `#E6D8C8` | Secondary surfaces |
| Deep wine | `#813F4B` | Primary accent/actions |
| Muted rose | `#B98583` | Occasional secondary accent |
| Sage | `#9B9B80` | Supporting accent |
| Ink | `#34302D` | Main text |
| Soft grey | `#827B73` | Secondary text |
| Fine border | `#DED5CA` | Dividers/outlines |

These are starting tokens. Maintain sufficient contrast and do not use every colour on every screen.

### Typography

- Display/editorial headings: Cormorant Garamond.
- Body and interface text: DM Sans.
- Occasional handwritten annotations: Caveat, used sparingly.

### Pancake and Peach characters

Use original, consistent companion illustrations representing the two users. They are a personal brand signature, not a recurring decorative requirement. Use them selectively on sign-in, empty states, and occasional small annotations. Do not turn the application into a cartoon or café-themed product.

### Texture and materials

- Very subtle paper grain only where useful.
- Fine rules and understated borders.
- Natural shadows only when needed for hierarchy.
- Editorial compositions, generous whitespace, and restrained handwritten annotations.
- Do not force every content item into a Polaroid frame.

## 6.3 Layout and responsive behavior

### Desktop

- Calm, narrow navigation rail or top navigation.
- Readable content column.
- Editorial variation across timeline entries.
- Map with contextual memory/place panel.
- Memory editor with clear sections rather than a dense admin form.

### Mobile

- Compact bottom navigation or simple menu.
- Touch-friendly date and place selection.
- Reachable save actions.
- Full-screen or near-full-screen map with a bottom sheet for pin details.
- Preserve editor content when switching sections.
- Make external Google Photos handoff clear; users may return to the app after viewing the album.

---

## 7. Screen-by-screen experience

### 7.1 Sign-in

Purpose: welcome the two invited users and communicate privacy.

- Warm paper background.
- Product name in an elegant serif.
- Small Pancake and Peach illustration.
- One short sentence about the private diary.
- Clear **Continue with Google** button.
- No marketing sections, pricing, testimonials, or public sign-up.

Suggested copy:

> A little place for all the places we've been, and all the moments we want to keep.

Unauthorized account message:

> This little space is private. This Google account hasn't been invited.

Do not reveal the allowlisted email addresses.

### 7.2 Home / Our Story

Suggested hierarchy:

1. Product wordmark and navigation.
2. A warm editorial greeting.
3. A featured memory or beginning-of-the-story entry.
4. Chronological memories grouped by year/month.
5. A discreet upcoming-plan section.
6. Add a memory action.

Use real diary content. Do not fill empty states with fake photos or demo memories.

### 7.3 Memory detail

Suggested hierarchy:

1. Event date and status.
2. Memory title.
3. Story/description.
4. Places visited, in visit order.
5. Notes and contributors.
6. A Google Photos album panel/action, if a URL is linked.
7. Edit action.

The album panel should communicate that the photographs open in Google Photos. It must not imply that the app hosts or embeds them.

### 7.4 Add-memory editor

- Clear section headings and short human labels.
- Optional prompts.
- Location search with map preview.
- A field for the Google Photos shared album URL.
- Short helper instructions explaining invite-only album setup.
- Clear save action.
- Preserve drafts where feasible.

### 7.5 Our Map

- Map is the primary visual.
- Use restrained custom pins.
- Completed and planned pins must be distinguishable without relying on colour alone.
- Selected pin opens a memory preview.
- Repeated place opens a list of visits and dates.
- Include date and status filters.
- Do not show photo thumbnails from Google Photos.

### 7.6 Photographs

- Present an editorial index of linked albums grouped by date/memory.
- Show title, date, place, and a clear external album action.
- Do not imitate a photo grid when image data is not available.

### 7.7 Our Plans

- Upcoming dates in chronological order.
- Each plan shows date, title, intended location, and status.
- Provide a simple action to mark a plan completed.
- Avoid a corporate calendar/task-manager aesthetic.

---

## 8. Interaction, motion, and microcopy

Motion should be subtle, purposeful, and quick.

Appropriate: gentle fade/slide when opening a memory, restrained transitions between timeline and map, small save confirmation, and smooth map camera transitions.

Avoid: constant floating animations, bouncing hearts, long transitions, scroll-jacking, or animation that delays interaction. Respect `prefers-reduced-motion`.

Use warm, human language without forcing pancake/peach puns into routine labels, errors, or every interaction.

| Generic | Preferred |
|---|---|
| Create record | Add a memory |
| Submit | Save this memory |
| No data found | No memories here yet |
| Add event | Plan a date |
| Add URL | Link our Google Photos album |
| Delete record | Remove this memory |
| Event details | The story of this day |

Keep errors direct and understandable. Do not make serious errors sound cute.

---

## 9. Data model

Use PostgreSQL. Keep the schema small and relational.

### `User`

- `id`
- `googleSubjectId` — stable Google identity subject; unique
- `email` — normalized, unique
- `displayName`
- `avatarUrl` — optional
- `createdAt`
- `updatedAt`

### `Diary`

- `id`
- `name`
- `timezone`
- `createdAt`

### `DiaryMember`

- `id`
- `diaryId`
- `userId`
- `role`
- `joinedAt`

Add a unique constraint on `(diaryId, userId)`. Seed only the two approved members.

### `Memory`

- `id`
- `diaryId`
- `title`
- `description` — optional story
- `eventDate`
- `startTime` — optional
- `status` — `PLANNED` or `COMPLETED`
- `googlePhotosAlbumUrl` — nullable string
- `createdById`
- `updatedById`
- `createdAt`
- `updatedAt`
- `deletedAt` — optional soft-delete timestamp

### `Location`

- `id`
- `memoryId`
- `placeName`
- `formattedAddress`
- `latitude`
- `longitude`
- `googlePlaceId` — nullable
- `visitOrder`
- `note` — optional
- `createdAt`
- `updatedAt`

### `Note`

- `id`
- `memoryId` — nullable for standalone notes
- `authorId`
- `content`
- `createdAt`
- `updatedAt`

### `Tag` and `MemoryTag` (optional)

Use a many-to-many relation if tags are implemented. Do not let tags delay the MVP.

### Important constraints

- Every memory belongs to the shared diary.
- Every location belongs to a memory.
- Repeated visits to the same real-world place remain separate location/memory records.
- Group repeated visits by Google Place ID when available.
- Both diary members can access diary records.
- Enforce access through server-side membership checks.
- Store event dates separately from creation timestamps.
- Store coordinates as numeric values with suitable precision.
- Index diary ID, event date, status, Google Place ID, and fields used in search.
- The database stores only the Google Photos album URL; it stores no photo bytes, image URLs, thumbnails, or copied media metadata.

---

## 10. Technical architecture

Use a modular monolith. There is no reason to introduce microservices for two users.

### 10.1 Final stack

| Layer | Technology | Notes |
|---|---|---|
| Web application | Next.js + TypeScript | Frontend and server-side application logic |
| Styling | Tailwind CSS + custom design tokens | Editorial visual system |
| Components | Accessible custom components; selectively use a component library | Avoid generic dashboard look |
| Database | PostgreSQL on Neon | Start on Free plan; reassess based on actual usage and reliability needs |
| ORM/migrations | Prisma | Use Prisma migrations and generated client |
| Authentication | Google OAuth through a maintained auth library | Sign-in identity only; no Photos scopes in MVP |
| Maps | Google Maps JavaScript API | Private, authenticated diary views |
| Place search | Google Places API | Search and save place metadata |
| Photo library | Google Photos shared albums | Manually created, invite-only; app stores URL only |
| Deployment | Vercel or equivalent | Keep secrets in encrypted environment variables |

**Explicitly not in the stack:** AWS RDS, S3, Supabase Storage, Firebase Storage, Cloudinary, Google Photos Picker, image proxying, photo ingestion, or thumbnail generation.

### 10.2 High-level architecture

```mermaid
flowchart TD
    A[Two authorized users] --> WEB[Next.js application]
    WEB --> AUTH[Google OAuth sign-in]
    AUTH --> ALLOW[Server-side two-email allowlist]
    ALLOW --> APP[Application services / server actions]
    APP --> DB[(Neon PostgreSQL)]
    APP --> MAPS[Google Maps and Places APIs]
    APP --> ALBUM[Store Google Photos shared-album URL]
    ALBUM --> OUT[Open album in Google Photos]
    OUT --> GPHOTOS[Google Photos enforces invited-member access]
```

### 10.3 Application modules

- `auth`
- `diary`
- `memories`
- `locations`
- `map`
- `search`
- `plans`
- `notes`
- `google-photos-links` — URL validation and external-link presentation only

Do not create `photo-import`, `storage`, `image-processing`, or `thumbnail` modules for the MVP.

### 10.4 Database hosting: Neon

Start with Neon's Free plan rather than AWS RDS or a self-managed PostgreSQL server.

Current published Free-plan limits should be rechecked in the Neon console before deployment. At the time this specification was updated, Neon documents:

- $0/month with no fixed trial expiry.
- 1 GB PostgreSQL storage per project.
- 100 compute-unit hours per project per month.
- 5 GB public network transfer per project per month.
- Compute scales to zero after five minutes of inactivity; the first request after idle may experience a cold start.
- No uptime SLA on the Free plan.

The diary's structured data should be small, so the storage allowance is likely sufficient initially. However, a free tier is not a substitute for a backup strategy or an uptime commitment. Monitor usage and limits. Upgrade only when actual usage, recovery requirements, or availability needs justify it.

Use Neon's pooled connection string for normal application traffic where appropriate and a direct connection for Prisma migrations if required by the current Prisma/Neon setup. Keep both connection strings server-side. Follow the current Prisma and Neon integration documentation when configuring the project.

### 10.5 Database and backup strategy

- Commit Prisma schema and migrations to Git.
- Use separate development and production Neon projects, or a clearly isolated development branch if suitable.
- Never run experimental migrations against production.
- Schedule regular logical database exports (`pg_dump`) and store them encrypted in a separate location.
- Periodically test restoring a backup into a disposable database.
- Do not assume a free plan's point-in-time restore window is a complete long-term backup.
- Back up the diary metadata and album URLs; the original photos remain in Google Photos.

### 10.6 Security and privacy

- All secrets remain server-side.
- Restrict OAuth redirect URIs to the production application host and approved development origins.
- Validate OAuth state and use secure sessions.
- Enforce the allowlist and diary membership on every protected operation.
- Validate all user input, including album URLs.
- Accept only HTTPS album URLs from Google Photos domains confirmed during implementation.
- Do not fetch, scrape, proxy, or embed Google Photos album contents.
- Do not log session tokens, OAuth tokens, private notes, or full sensitive URLs unnecessarily.
- Use HTTPS.
- Add rate limits to authentication and sensitive endpoints.
- Provide logout and session revocation behavior.
- Review Google's current OAuth policies and Google Photos sharing behavior before launch.

### 10.7 Google OAuth domain setup

- Production app: `https://app.pancakes-peaches.in`.
- Configure the authorized JavaScript origin for the actual app origin if required by the selected auth flow.
- Configure the exact OAuth redirect URI used by the auth library.
- Verify domain ownership and configure the OAuth consent screen as required.
- Domain ownership does not automatically grant Google Photos API access or approval. The MVP does not use Google Photos API scopes, but Google sign-in still requires correct OAuth configuration.
- Keep development and production OAuth credentials separated.

---

## 11. Non-functional requirements

### Performance

- Fast initial page load.
- Lazy-load map and other heavy client-side features.
- Debounce place search.
- Paginate or progressively load long timelines.
- Avoid fetching all map memories when date filters can reduce the result set.
- Do not load or transform photographs because the application does not host them.

### Accessibility

- Keyboard-operable navigation and controls.
- Visible focus states.
- Semantic headings and form labels.
- Sufficient colour contrast.
- Accessible map/list alternative.
- Meaningful labels for external album links.
- Reduced-motion support.

### Reliability

- A memory can be saved even without an album URL or location.
- An invalid album URL must not prevent editing other memory fields; show a clear validation error.
- Handle unavailable or deleted Google Photos albums gracefully. The app cannot determine the cause automatically; explain that the user may need to check sharing permissions in Google Photos.
- Preserve unsaved editor content where feasible.
- Show understandable loading, success, empty, and error states.
- Avoid duplicate form submissions.

### Data portability

Plan for an eventual export containing:

- Memory metadata.
- Locations and coordinates.
- Notes and tags.
- Google Photos album URLs.
- A machine-readable JSON manifest.

A PDF keepsake export can be a later feature. It may include links to albums, but it cannot export album photographs unless a separate, explicitly approved photo-export workflow is added in the future.

---

## 12. MVP scope and acceptance criteria

The MVP is complete when both invited users can independently sign in and use the shared diary end to end.

### Authentication and privacy

- [ ] Google OAuth works.
- [ ] Only the two configured accounts can access the application.
- [ ] Unauthorized accounts are denied server-side.
- [ ] Every protected route, server action, and data operation checks authorization.
- [ ] Both users see the same shared diary.
- [ ] Logout works.
- [ ] No public registration exists.

### Memories

- [ ] Create a completed memory.
- [ ] Create a planned memory.
- [ ] Edit a memory.
- [ ] Delete or soft-delete a memory with confirmation.
- [ ] Save a memory without an album URL or locations.
- [ ] Show creator and last editor where appropriate.
- [ ] Deleting a memory never deletes a Google Photos album.

### Locations and map

- [ ] Search for and select a place.
- [ ] Store its coordinates and place metadata.
- [ ] Add multiple locations to one memory.
- [ ] Reorder locations.
- [ ] Display memory pins on the map.
- [ ] Open a memory preview from a pin when a place has one matching visit.
- [ ] When a place has multiple visits, show the dates and let the user choose which memory to open.
- [ ] Filter map pins by date range and status.
- [ ] Provide an accessible list alternative.

### Google Photos album links

- [ ] Add an optional Google Photos shared-album URL to a memory.
- [ ] Validate URL format and HTTPS scheme.
- [ ] Display a clearly labelled **Open album in Google Photos** action.
- [ ] Open the link externally and safely.
- [ ] Edit or remove the URL.
- [ ] Explain that the album must be shared directly with the other user's Google account and Link sharing should remain off.
- [ ] Do not embed album contents or thumbnails.
- [ ] Do not request Google Photos API scopes.
- [ ] Do not upload, download, copy, or store photographs in the application.

### Photographs / album index

- [ ] List memories with linked albums.
- [ ] Group by date/year.
- [ ] Search and filter the album index.
- [ ] Open the corresponding album in Google Photos.
- [ ] Clearly distinguish an album link from an in-app photo gallery.

### Browsing

- [ ] Browse memories chronologically.
- [ ] Filter by custom date range.
- [ ] Filter by planned/completed status.
- [ ] Search by title, place, description, and notes.
- [ ] When a place matches multiple memories, show each matching date.
- [ ] Open a full memory detail page.

### Brand and companion avatars

- [ ] Product name is Pancakes & Peaches throughout.
- [ ] Pancake and Peach have a consistent, original paired illustration style.
- [ ] Each user is represented by the correct companion avatar.
- [ ] Avatars are used selectively and do not compete with the journal content.
- [ ] Contributor identity is not communicated by colour alone.

### Experience quality

- [ ] Desktop and mobile layouts are usable.
- [ ] Empty, loading, success, and error states are designed.
- [ ] UI follows the visual direction.
- [ ] No fake photo thumbnails, fake demo data, or unnecessary AI decoration.

---

## 13. Implementation phases

### Phase 1 — Foundation and visual language

- Set up Next.js, TypeScript, linting, formatting, and environment configuration.
- Establish design tokens and typography.
- Build navigation, page shell, buttons, inputs, dialogs, and layout primitives.
- Configure Google OAuth sign-in.
- Implement the two-account server-side allowlist.
- Create the shared diary and membership model.
- Provision Neon PostgreSQL and configure Prisma.
- Add migration workflow and encrypted backup procedure.
- Build sign-in, home page, and empty states.

**Exit condition:** Both users can securely sign in and see the same empty diary; a third account is rejected by the server.

### Phase 2 — Memories and locations

- Implement memory CRUD.
- Implement planned/completed status.
- Integrate Google Places search.
- Implement multiple locations and ordering.
- Integrate map pins and memory previews.
- Implement repeated-place previews.
- Add date-range and status filters.

**Exit condition:** Both users can record and browse dates and places, including repeat visits.

### Phase 3 — Google Photos album references

- Add the Google Photos shared-album URL field to memory create/edit flows.
- Add helper instructions for manually creating an album, inviting the other account, and keeping Link sharing off.
- Validate and store the album URL.
- Add external **Open album in Google Photos** actions on memory details and the Photographs index.
- Test with both invited Google accounts and an unauthorized Google account.
- Confirm that removing a diary entry never changes Google Photos content.

**Exit condition:** Both users can attach and open their invite-only shared albums while the app stores no photographs.

### Phase 4 — Plans, polish, and launch

- Complete upcoming plans and plan-to-memory conversion.
- Add search and consistent filters.
- Polish mobile experience.
- Add accessibility and reduced-motion support.
- Configure backups and basic monitoring.
- Test unauthorized access to every protected API and page.
- Test external album access and the no-link-sharing workflow.
- Deploy production application.

**Exit condition:** The complete diary workflow works reliably on desktop and mobile, and both privacy boundaries are understood and configured.

---

## 14. Explicitly out of scope for the first release

- Google Photos Picker integration.
- Automatic scanning of either Google Photos library.
- Automatic access to Partner Sharing libraries.
- In-app rendering of Google Photos album contents.
- Photo upload, download, copying, hosting, or synchronization.
- S3, Supabase Storage, Firebase Storage, Cloudinary, or any other object storage.
- Photo thumbnails, image transformations, or image proxying.
- AI-generated relationship summaries.
- AI photo recognition or automatic date creation.
- Public profiles or public sharing pages.
- Social feeds, likes, comments, or followers.
- Chat or messaging.
- Complex collaborative editing or real-time presence.
- Automatic location tracking.
- Calendar synchronization.
- Travel booking or recommendations.
- Native mobile applications.
- Complex analytics dashboards.

Reconsider these only when a concrete need appears and the product constraints are deliberately revisited.

---

## 15. Product quality checklist

### Does it feel personal?

- Does it look like part of a private journal?
- Are stories, dates, and places given enough space?
- Is the language human and understated?
- Does the screen avoid generic SaaS patterns?

### Is it effortless?

- Can a memory be created quickly?
- Are optional fields genuinely optional?
- Is it easy to add or correct a place?
- Is the Google Photos album handoff clear?

### Is it trustworthy?

- Is every application operation protected by server-side authorization?
- Are Google Photos albums shared directly with the intended account?
- Is Link sharing disabled?
- Does the UI explain that Google Photos permissions are managed separately?
- Are album URLs handled as references, not as credentials?
- Are errors recoverable?

### Will it age well?

- Does the UI work with hundreds of memories?
- Can the timeline be browsed by year?
- Can the database be backed up and restored?
- Can diary metadata and album links be exported?
- Does the product avoid depending on undocumented Google Photos behavior?

---

## 16. Final product direction

Build **Pancakes & Peaches** as a quiet, elegant, private journal that becomes more meaningful over time.

Google Photos keeps the photographs. Pancakes & Peaches keeps the story around them: the dates, places, plans, notes, and memories.

The map tells them where they went.  
The timeline tells them when.  
The stories help them remember how it felt.  
The album links take them back to the photographs in Google Photos.

**The goal is not to build the most feature-rich diary. It is to build a place they will still love opening many years from now.**

---

## 17. Confirmed product decisions and precedence

This section records the latest decisions and overrides any older conflicting assumptions in this document or earlier drafts.

1. **Official name:** Pancakes & Peaches.
2. **Domain:** `pancakes-peaches.in`; application planned at `app.pancakes-peaches.in`.
3. **Meaning:** Pancake is her pet name; Peach is his pet name.
4. **Users:** exactly two allowlisted Google accounts; no public registration.
5. **Authorization:** every protected application operation is checked server-side. Google Photos album permissions are a separate Google-managed boundary.
6. **Database:** PostgreSQL on Neon Free initially, accessed through Prisma. Do not provision AWS RDS for the MVP.
7. **Photos:** remain in Google Photos. No photo bytes are stored in Pancakes & Peaches.
8. **Album workflow:** manually create one Google Photos shared album per outing, invite the other person directly, keep Link sharing off, add the selected photos, and save the album URL to the memory.
9. **Photo display:** open the album in Google Photos. Do not promise embedded photos, album thumbnails, or in-app synchronization.
10. **No object storage:** no S3, Supabase Storage, Firebase Storage, Cloudinary, or equivalent for the MVP.
11. **Google APIs:** use Google OAuth for sign-in only. Do not integrate Google Photos Picker in the MVP.
12. **Collaboration:** both users can create, edit, and delete shared diary entries.
13. **Repeated places:** preserve every visit as a separate memory/location record. A repeated-place map pin lists visits so the user chooses the date to open.
14. **Visual direction:** editorial keepsake journal — warm, elegant, nostalgic, understated, and personal.
15. **Characters:** original Pancake and Peach companion illustrations used selectively as avatars and brand motifs.

If a future requirement changes the photo strategy (for example, a true in-app photo gallery), treat that as a new architecture decision. Reassess Google's current API and policy constraints before adding any image-copying or storage service.

---

## 18. Official implementation references

Recheck these documents during implementation because provider behavior, pricing, and API policies can change.

- [Google Photos APIs overview](https://developers.google.com/photos/overview/about) — distinguishes the Picker API from the Library API and explains what each is intended to access.
- [Google Photos API updates](https://developers.google.com/photos/support/updates) — documents the March 31, 2025 changes, including the removal of shared-album API operations and the recommendation to direct users to Google Photos to manage sharing.
- [Google Photos API user data and developer policy](https://developers.google.com/photos/support/api-policy) — approved use cases, prohibited gallery-substitute use, and data-access requirements.
- [Google Photos Picker media items](https://developers.google.com/photos/picker/guides/media-items) — explains user-selected media retrieval and the temporary nature of Picker media URLs; included for future reference only, not part of this MVP.
- [Google Photos Help: stop sharing an album and manage settings](https://support.google.com/photos/answer/6280921) — explains turning link sharing off and removing album members; use this when writing the in-app setup instructions.
- [Neon plans](https://neon.com/docs/introduction/plans) and [Neon pricing](https://neon.com/pricing) — current Free-plan limits and paid usage pricing.
- [Prisma documentation](https://www.prisma.io/docs) — schema, migrations, and connection configuration.
