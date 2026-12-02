
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { CalendarEvent } from "@/types/workspace";

export default function EventsPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      setError("");
      const data = await apiFetch<CalendarEvent[]>("/api/events");
      setEvents(
        [...data].sort(
          (a, b) =>
            new Date(a.starts_at).getTime() -
            new Date(b.starts_at).getTime()
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load events");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim() || !startsAt) return;

    try {
      setSaving(true);
      setError("");

      await apiFetch<CalendarEvent>("/api/events", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          starts_at: new Date(startsAt).toISOString(),
          ends_at: endsAt ? new Date(endsAt).toISOString() : null,
          location: location.trim() || null,
        }),
      });

      setTitle("");
      setDescription("");
      setStartsAt("");
      setEndsAt("");
      setLocation("");

      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create event");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this event?")) return;

    try {
      setError("");
      await apiFetch<void>(`/api/events/${id}`, {
        method: "DELETE",
      });
      setEvents((current) => current.filter((event) => event.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete event");
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Calendar & Events</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Schedule and manage your upcoming events.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border p-5"
      >
        <h2 className="text-xl font-semibold">Add New Event</h2>

        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Event title"
          className="w-full rounded-lg border bg-background px-3 py-2"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={3}
          className="w-full rounded-lg border bg-background px-3 py-2"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm">
            Start date & time *
            <input
              required
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2"
            />
          </label>

          <label className="space-y-2 text-sm">
            End date & time
            <input
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2"
            />
          </label>
        </div>

        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location (optional)"
          className="w-full rounded-lg border bg-background px-3 py-2"
        />

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-5 py-2 text-primary-foreground disabled:opacity-50"
        >
          {saving ? "Saving..." : "Add Event"}
        </button>
      </form>

      {error && (
        <p className="rounded-lg border border-red-500 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Your Events</h2>

        {loading ? (
          <p className="text-muted-foreground">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="rounded-xl border p-6 text-center text-muted-foreground">
            No events yet. Add your first event above.
          </p>
        ) : (
          events.map((event) => (
            <article
              key={event.id}
              className="flex flex-col justify-between gap-4 rounded-xl border p-5 sm:flex-row"
            >
              <div className="space-y-2">
                <h3 className="font-semibold">{event.title}</h3>

                {event.description && (
                  <p className="text-sm text-muted-foreground">
                    {event.description}
                  </p>
                )}

                <p className="text-sm">
                  {new Date(event.starts_at).toLocaleString()}
                </p>

                {event.ends_at && (
                  <p className="text-sm text-muted-foreground">
                    Ends: {new Date(event.ends_at).toLocaleString()}
                  </p>
                )}

                {event.location && (
                  <p className="text-sm text-muted-foreground">
                    Location: {event.location}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleDelete(event.id)}
                className="h-fit rounded-lg border border-red-500 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
