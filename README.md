# Pinellas Christian Center

The church's announcements website. Anyone can read announcements. Leaders post them, with videos and voice notes if they like. Members can make an account, join groups, and submit posts for approval.

The database, permissions, API, site layout, announcements, weekly calendar, videos, and the leaders' login and dashboard work. Member sign-up and the other tabs are still to be built.

Built with [Next.js](https://nextjs.org/docs), [Supabase](https://supabase.com/docs) (database, logins, file storage), and Vercel for hosting.

## Setup

You need Node.js 22 or newer.

**Once, for the whole team:**

1. Create a free project at [supabase.com](https://supabase.com/dashboard) and invite your teammate to the organization.
2. Create the tables, using the project ref from the dashboard's address bar:
   ```
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```
3. In the dashboard under **Authentication**, set the Site URL to `http://localhost:3000`, then change two email templates. New free projects can only do this after [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) is set up:
   - Confirm sign up: change the link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
   - Reset password: paste in all of `supabase/templates/recovery.html`, with the subject `Nouvo modpas / New password`. Forgotten passwords don't work without this.
4. Add the first admin. Create a user under **Authentication → Users**, then run this in the SQL editor:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

5. Add the pastor the same way, but with `role = 'leader'`. To greet the pastor by name on the dashboard, set `full_name` in the same `update`. The pastor can then choose a password with "I forgot my password".

**On each computer:**

```
npm install
cp .env.example .env.local    # then fill in the two values
npm run dev
```

Open http://localhost:3000. You should see "Poko gen anons" or "No announcements yet."

## Who can do what

| | Visitor | Member | Leader | Admin |
|---|---|---|---|---|
| Read published announcements | yes | yes | yes | yes |
| Submit a post for approval | | yes | | |
| See the calendar | yes | yes | yes | yes |
| Add, edit or delete calendar events | | | yes | yes |
| Watch videos | yes | yes | yes | yes |
| Add, edit or delete videos | | | yes | yes |
| Publish, approve, edit or delete any post | | | yes | yes |
| Add videos and voice notes | | | yes | yes |
| See the member list and change roles | | | | yes |

Members can also edit their own post until it's approved, and delete it any time.

The database enforces these rules, in `supabase/migrations`. The website's own checks only give friendlier errors, so a new feature isn't safe until its database rule is.

## Where things are

| Path | What it does |
|---|---|
| `src/app/[locale]/` | The pages. `layout.tsx` is the frame around all of them |
| `src/components/` | Header, menu, language button, footer, and the shared pieces under [The look](#the-look) |
| `src/components/menu-list.ts` | The menu's tabs, in order, and which pages are hidden |
| `src/components/auth/` | Login, forgotten password, and log out |
| `src/components/announcements/` | Showing, writing, and deleting announcements |
| `src/components/calendar/` | Showing, writing, and deleting calendar events |
| `src/components/videos/` | Showing, writing, and deleting videos |
| `src/lib/calendar.ts` | Works out the week, in the church's time zone |
| `src/lib/church.ts` | The church's address, phone, service times, and Zelle. Fill these in before launch |
| `src/app/globals.css` | The site's colors and text size |
| `messages/` | The site's wording, one file per language |
| `src/i18n/` | Which languages the site has |
| `supabase/migrations/` | Tables and permission rules. To change the database, add a file with `npx supabase migration new name`. Don't edit one that has been pushed. |
| `supabase/tests/` | Tests for the permission rules |
| `src/app/api/announcements/` | List, create, edit, approve, delete |
| `src/app/auth/confirm/` | Handles the link in the sign-up email |
| `src/lib/upload-media.ts` | Uploads a voice note or video from the browser |
| `src/lib/auth-actions.ts` | Logging in and out, and changing a forgotten password |
| `src/lib/current-member.ts` | Who is logged in, and their role |
| `src/lib/supabase/` | `client.ts` for the browser, `server.ts` for the server |

## The look

Colors are at the top of `src/app/globals.css`, and changing one there changes it everywhere. The font is [Geist](https://fonts.google.com/specimen/Geist), set in `src/app/[locale]/layout.tsx`.

The background photos are in `src/photos`, and `src/lib/photos.ts` says where each one is used. To use one of the church's own, save it over the file with the same name.

The photos there now are free ones from [Unsplash](https://unsplash.com/license). None of them show the church or its members:

| File | Shows | By |
|---|---|---|
| `hero.jpg` | A Bible on a dock at sunrise | [Aaron Burden](https://unsplash.com/photos/book-on-top-of-table-and-body-of-water-535Npq1wFG8) |
| `visit.jpg` | St. Petersburg from the St. Pete Pier | [AK](https://unsplash.com/photos/a-view-of-a-city-from-across-the-water-b4p0J9klUoc) |
| `sermons.jpg` | Hands holding a Bible | [Rod Long](https://unsplash.com/photos/persons-hand-holding-book-page-DRgrzQQsJDA) |
| `events.jpg` | Raised hands under a light | [Edwin Andrade](https://unsplash.com/photos/group-of-people-waving-their-hands-6liebVeAfrY) |
| `connect.jpg` | A waterfront walkway with palm trees | [Marcus Urbenz](https://unsplash.com/photos/white-wooden-dock-on-body-of-water-during-daytime-0KYw9Q2mX0Y) |
| `giving.jpg` | Boats in a harbor | [adam roye](https://unsplash.com/photos/sailboats-and-yachts-docked-in-a-harbor-with-city-skyline-1_jHT6KbqXE) |

Build new pages from these so they match:

| Piece | Use it for |
|---|---|
| `<PageHeader title="…" photo={photos.events}>` | The photo and title at the top of a page |
| `<BackgroundPhoto>` | A photo behind words, with shading so they stay readable |
| `primaryButton`, `secondaryButton`, `dangerButton` in `announcements/button-styles.ts` | Buttons. One primary button per page |
| `inputStyle`, `labelStyle`, `errorStyle` in `form-styles.ts` | Forms |
| `<Icon name="…" />` | Small line icons, always next to words |
| `className="glass"` or `"glass-dark"` | See-through panels over a photo. `glass` has dark words, `glass-dark` has white words. Use at most four on a screen |
| `className="card"` | A white card with a soft shadow |
| `className="rise"` | Makes a card slide up a little as it scrolls into view |
| `className="band"` | A strip of color that reaches both screen edges, when it's directly inside a page. Add `band-inset` for a rounded panel |

Pages line up with the middle column by themselves. Keep words at the normal text size or bigger, and buttons at least as tall as these, because many members read on phones.

## Pages and languages

Every page's address starts with its language: `/ht/videos` or `/en/videos`. First-time visitors get the language their device is set to, or Kreyòl if we don't have it. After that, the site remembers what they pick.

**To build a page,** open its file, such as `src/app/[locale]/events/page.tsx`, and replace `<ComingSoon />`.

**To show a hidden page,** delete it from `hiddenPages` in `src/components/menu-list.ts`. Events and Our Staff are hidden until they're built.

**To add wording,** don't type it into the page. Put it in both `messages/en.json` and `messages/ht.json`, then use it by name:

```tsx
const t = await getTranslations("nav"); // in an async server component
const t = useTranslations("nav");       // in any other component
t("videos");                           // "Videos" or "Videyo"
```

`npm test` fails if one language is missing something.

**To link to a page,** import `Link` from `@/i18n/navigation` and leave the language out: `<Link href="/videos">`.

**To add a language,** add it to `src/i18n/routing.ts` and make its file in `messages/`.

This covers the site's own wording. The pastor writes each post in Kreyòl, English, or both. If a post is missing the reader's language, they see the original with a short note.

## Announcement pages

| Page | What it does |
|---|---|
| `/` | The 3 newest announcements, with the newest one biggest |
| `/announcements` | The 50 newest |
| `/admin/announcements` | For leaders: add, edit, and delete |

## Calendar

The home page shows this week's events, from Sunday through next Sunday. Leaders add, edit, and delete them at `/admin/calendar`.

An event happens every week or one time only. Weekly events show up by themselves until someone deletes them. One-time events leave the leaders' list once their week is over, but stay in the `events` table.

## Videos

`/videos` shows the 100 newest videos, with the newest one biggest. Leaders add, edit, and delete them at `/admin/videos`.

The pastor pastes a link, and we save only the link, title, and date. The video stays where it was posted. `src/lib/video-links.ts` works out where a link goes:

| Link from | What people see |
|---|---|
| YouTube | YouTube's player. The title fills in by itself. The video has to be Public or Unlisted |
| Facebook | Facebook's player. The video has to be Public |
| Instagram | Instagram's own embed |
| Anywhere else | A big button that opens that website |

If Facebook won't tell us which video a share link is for, it shows as a button too.

Videos are in the `sermons` table, which got its name because sermons were the first videos on the site.

## Leaders' pages

Leaders get in from the link at the bottom of every page. They stay logged in on that device until they log out.

| Page | What it does |
|---|---|
| `/login` | Log in |
| `/forgot-password` | Sends an email with a link |
| `/reset-password` | Where that link goes, to choose a new password |
| `/admin` | The dashboard |

**To add something to the dashboard:**

1. Make its page in `src/app/[locale]/admin/`, with its contents inside `<LeadersOnly>`.
2. Add a line to `tools` in `src/app/[locale]/admin/page.tsx`.
3. Add its wording under `leaders.tools` in both messages files.

## API

| Request | What it does |
|---|---|
| `GET /api/announcements` | Published announcements. Optional: `?category=`, `?groupId=`, `?status=pending` |
| `POST /api/announcements` | Create one. Leaders publish right away, members wait for approval |
| `PATCH /api/announcements/:id` | Edit, or approve with `{ "status": "published" }` |
| `DELETE /api/announcements/:id` | Delete it and its files |

```json
{
  "title": "Sunday service",
  "body": "Join us at 10.",
  "language": "en",
  "translations": { "ht": { "title": "Sèvis dimanch", "body": "Vini a 10 è." } },
  "category": "service",
  "groupId": null,
  "eventAt": "2027-01-03T10:00:00-05:00",
  "media": [
    { "kind": "audio", "storagePath": "the value uploadMedia() returned" },
    { "kind": "instagram", "url": "https://www.instagram.com/reel/..." }
  ]
}
```

`language` is the language of `title` and `body`, and `translations` holds the others. When editing, `translations` and `media` replace the old lists, so anything you leave out is deleted.

Categories are `general`, `service`, `event`, `birthday`, and `rehearsal`. A `groupId` of `null` means the post is for everyone.

Logging in and out is in `src/lib/auth-actions.ts`. There's no sign-up page yet. When you build it, pass the person's name to `signUp` as `options.data.full_name`.

## Videos and voice notes

**Instagram:** the pastor copies the link to a post or reel and pastes it in. Instagram keeps hosting the video, and we save only the link. It has to be a public post, and stories don't work. It shows on the page with [Instagram's embed](https://developers.facebook.com/documentation/instagram-platform/oembed), or as a link if that can't load.

**WhatsApp:** there's no link to paste, so the voice note is uploaded as a file. On an iPhone: hold the voice note, tap Forward, tap the share button, choose Save to Files, then pick that file on the website. These are `.opus` files, which iPhones can play on the web from [iOS 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/).

Files can be up to 50 MB, the Supabase free plan's limit.

## Checks

```
npm run lint
npm run typecheck
npm test
npx supabase test db    # permission rules; needs Docker and `npx supabase start`
```

## Before real members use it

- **Email:** Supabase's built-in email only reaches your own team, at 2 messages an hour. Set up [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) or nobody can confirm an account or replace a forgotten password.
- **Free plan:** it has 1 GB of file storage, and the project pauses after a week without use. Check [current limits](https://supabase.com/pricing).
- **Site URL:** change it in Supabase to the live address.
