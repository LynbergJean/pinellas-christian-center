import { formatTime } from "@/lib/calendar";

/** "7:00 PM", or "7:00 PM – 8:30 PM" when there's an end time. Each time stays on one line. */
export function EventTime({ event }: { event: { start_time: string; end_time: string | null } }) {
  return (
    <>
      <span className="whitespace-nowrap">{formatTime(event.start_time)}</span>
      {event.end_time && (
        <>
          {" – "}
          <span className="whitespace-nowrap">{formatTime(event.end_time)}</span>
        </>
      )}
    </>
  );
}
