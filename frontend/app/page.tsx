
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  CheckCircle2,
  CalendarClock,
  FileText,
  Sparkles,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type {
  CalendarEvent,
  Note,
  Task,
} from "@/types/workspace";

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch<Task[]>("/api/tasks"),
      apiFetch<Note[]>("/api/notes"),
      apiFetch<CalendarEvent[]>("/api/events"),
    ]).then(([tRes, nRes, eRes]) => {
      if (tRes.status === "fulfilled") setTasks(tRes.value);
      if (nRes.status === "fulfilled") setNotes(nRes.value);
      if (eRes.status === "fulfilled") setEvents(eRes.value);
      setLoading(false);
    });
  }, []);

  const pendingTasks = tasks.filter(
    (t) => t.status !== "done"
  );

  const recentNotes = [...notes]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 3);

  const upcomingEvents = [...events]
    .filter(
      (event) =>
        new Date(event.starts_at).getTime() >= Date.now()
    )
    .sort(
      (a, b) =>
        new Date(a.starts_at).getTime() -
        new Date(b.starts_at).getTime()
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">

      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border bg-white p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome to Expert Assistant
          </h1>

          <p className="text-sm text-slate-600 mt-1">
            Today&apos;s overview: {pendingTasks.length} open tasks ·{" "}
            {upcomingEvents.length} upcoming events · {notes.length} notes
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/tasks"
            className="inline-flex h-7 items-center gap-1 rounded-[min(var(--radius-md),12px)] border border-transparent bg-primary px-2.5 text-[0.8rem] font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            New Task
          </Link>

          <Link
            href="/chat"
            className="inline-flex h-7 items-center gap-1 rounded-[min(var(--radius-md),12px)] border border-border bg-background px-2.5 text-[0.8rem] font-medium"
          >
            <Sparkles className="h-4 w-4" />
            Ask AI
          </Link>
        </div>
      </section>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Open Tasks
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : pendingTasks.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Synced from FastAPI + MongoDB
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Upcoming Events
            </CardTitle>
            <CalendarClock className="h-4 w-4 text-emerald-600" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : upcomingEvents.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Deadlines &amp; sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Recent Notes
            </CardTitle>
            <FileText className="h-4 w-4 text-amber-600" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : notes.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Ready for Day 2 RAG indexing
            </p>
          </CardContent>
        </Card>

      </div>

      {/* Recent Notes and Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Recent Notes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-amber-600" />
              Recent Notes
            </CardTitle>

            <Link
              href="/notes"
              className="text-sm text-blue-600 hover:underline"
            >
              View All
            </Link>
          </CardHeader>

          <CardContent className="space-y-3">

            {loading ? (
              <p className="text-sm text-slate-500">
                Loading notes...
              </p>
            ) : recentNotes.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No notes available. Create your first note!
              </p>
            ) : (
              recentNotes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-lg border p-3 hover:bg-slate-50"
                >
                  <h3 className="font-medium text-sm">
                    {note.title}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {note.content}
                  </p>

                  <p className="text-xs text-slate-400 mt-2">
                    {new Date(note.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}

          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-emerald-600" />
              Upcoming Events
            </CardTitle>

            <Link
              href="/events"
              className="text-sm text-blue-600 hover:underline"
            >
              View All
            </Link>
          </CardHeader>

          <CardContent className="space-y-3">

            {loading ? (
              <p className="text-sm text-slate-500">
                Loading events...
              </p>
            ) : upcomingEvents.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No upcoming events. Your schedule is clear!
              </p>
            ) : (
              upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="rounded-lg border p-3 hover:bg-slate-50"
                >
                  <h3 className="font-medium text-sm">
                    {event.title}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(event.starts_at).toLocaleString()}
                  </p>

                  {event.location && (
                    <p className="text-xs text-slate-400 mt-1">
                      {event.location}
                    </p>
                  )}
                </div>
              ))
            )}

          </CardContent>
        </Card>

      </div>

    </div>
  );
}

