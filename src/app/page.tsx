import { Suspense } from "react";
import { listAnnouncements } from "@/lib/announcements";

// Placeholder that proves the backend works. Replace it with the real design.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl p-6 text-xl">
      <h1 className="text-3xl font-bold">Pinellas Christian Center</h1>
      <Suspense fallback={<p className="mt-6">Loading announcements…</p>}>
        <Announcements />
      </Suspense>
    </main>
  );
}

async function Announcements() {
  const { announcements, error } = await listAnnouncements({ status: "published" });
  if (error) throw error;
  if (announcements.length === 0) return <p className="mt-6">No announcements yet.</p>;

  return (
    <ul>
      {announcements.map((announcement) => (
        <li key={announcement.id} className="mt-6">
          <h2 className="text-2xl font-semibold">{announcement.title}</h2>
          <p className="whitespace-pre-line">{announcement.body}</p>
        </li>
      ))}
    </ul>
  );
}
