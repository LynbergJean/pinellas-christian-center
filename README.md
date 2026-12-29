# Pinellas Christian Center

The church's announcements website. Anyone can read announcements. Leaders post them, with videos and voice notes if they like. Members can make an account, join groups, and submit posts for approval.

The database, permissions, API, site layout, and announcements work. The login page and the other tabs are still to be built.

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
3. In the dashboard under **Authentication**, set the Site URL to `http://localhost:3000`, then change the link in two email templates:
   - Confirm sign up: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
   - Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`
4. Add the first admin. Create a user under **Authentication → Users**, then run this in the SQL editor:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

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
| Publish, approve, edit or delete any post | | | yes | yes |
| Add videos and voice notes | | | yes | yes |
| See the member list and change roles | | | | yes |

Members can also edit their own post until it's approved, and delete it any time.

The database enforces these rules, in `supabase/migrations`. The website's own checks only give friendlier errors, so a new feature isn't safe until its database rule is.

## Where things are

| Path | What it does |
|---|---|
| `src/app/[locale]/` | The pages. `layout.tsx` is the frame around all of them |
| `src/components/` | Header, menu tabs, language button, footer |
| `src/components/announcements/` | Showing, writing, and deleting announcements |
| `src/lib/church.ts` | The church's address, phone, service times, and Zelle. Fill these in before launch |
| `src/app/globals.css` | The site's colors and text size |
| `messages/` | The site's wording, one file per language |
| `src/i18n/` | Which languages the site has |
| `supabase/migrations/` | Tables and permission rules. To change the database, add a file with `npx supabase migration new name`. Don't edit one that has been pushed. |
| `supabase/tests/` | Tests for the permission rules |
| `src/app/api/announcements/` | List, create, edit, approve, delete |
| `src/app/auth/confirm/` | Handles links in sign-up and password emails |
| `src/lib/upload-media.ts` | Uploads a voice note or video from the browser |
| `src/lib/current-member.ts` | Who is logged in, and their role |
| `src/lib/supabase/` | `client.ts` for the browser, `server.ts` for the server |

## Pages and languages

Every page's address starts with its language: `/ht/sermons` or `/en/sermons`. First-time visitors get the language their device is set to, or Kreyòl if we don't have it. After that, the site remembers what they pick.

**To build a page,** open its file, such as `src/app/[locale]/sermons/page.tsx`, and replace `<ComingSoon />`.

**To add wording,** don't type it into the page. Put it in both `messages/en.json` and `messages/ht.json`, then use it by name:

```tsx
const t = await getTranslations("nav"); // in an async server component
const t = useTranslations("nav");       // in any other component
t("sermons");                           // "Sermons" or "Predikasyon"
```

`npm test` fails if one language is missing something.

**To link to a page,** import `Link` from `@/i18n/navigation` and leave the language out: `<Link href="/sermons">`.

**To add a language,** add it to `src/i18n/routing.ts` and make its file in `messages/`.

This covers the site's own wording. The pastor writes each post in Kreyòl, English, or both. If a post is missing the reader's language, they see the original with a short note.

## Announcement pages

| Page | What it does |
|---|---|
| `/` | The 3 newest announcements |
| `/announcements` | The 50 newest |
| `/admin/announcements` | For leaders: add, edit, and delete |

**For the dashboard:** link to `/admin/announcements`, or put `<AnnouncementManager />` on the dashboard inside `<LeadersOnly>`. People who aren't logged in as a leader only see a message for now. Once there's a login page, link to it from `src/components/announcements/leaders-only.tsx`.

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

For logging in, call Supabase from the browser: `signUp`, `signInWithPassword`, and `signOut` on `createClient().auth`. Pass the person's name to `signUp` as `options.data.full_name`.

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

- **Email:** Supabase's built-in email only reaches your own team, at 2 messages an hour. Set up [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) or nobody can confirm an account.
- **Free plan:** it has 1 GB of file storage, and the project pauses after a week without use. Check [current limits](https://supabase.com/pricing).
- **Site URL:** change it in Supabase to the live address.
