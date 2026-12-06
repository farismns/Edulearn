"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Table, {
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { getDashboard } from "../services/dashboardService";

export default function DashboardPage() {
  const [summary, setSummary] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const fetchDashboard = useCallback(async () => getDashboard(), []);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchDashboard();
      setSummary(result.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchDashboard]);
  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then((result) => {
        if (active) {
          setSummary(result.data);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchDashboard]);
  const cards = summary
    ? [
        { label: "Active Students", value: summary.active_students },
        { label: "Classes", value: summary.classes },
        {
          label: "Today’s Schedules",
          value: summary.today_schedules?.length || 0,
        },
        {
          label: "Upcoming Schedules",
          value: summary.upcoming_schedules?.length || 0,
        },
      ]
    : [];
  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Your tutoring activity at a glance."
        actions={
          <Button variant="secondary" onClick={load} disabled={loading}>
            Refresh
          </Button>
        }
      />
      {loading ? (
        <div
          role="status"
          className="rounded-card border border-border bg-white p-8 text-center text-text-secondary"
        >
          Loading dashboard…
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-card border border-danger/30 bg-danger-soft p-6 text-danger"
        >
          {error}
          <Button variant="secondary" className="ml-3" onClick={load}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((c) => (
              <article
                key={c.label}
                className="rounded-card border border-border bg-white p-5"
              >
                <p className="text-sm text-text-secondary">{c.label}</p>
                <p className="mt-2 text-3xl font-semibold text-text-primary">
                  {c.value}
                </p>
              </article>
            ))}
          </section>
          <section className="grid gap-6 xl:grid-cols-2">
            <article className="space-y-3 rounded-card border border-border bg-white p-5">
              <h2>Today’s Schedules</h2>
              {summary.today_schedules?.length ? (
                <ul className="divide-y divide-border">
                  {summary.today_schedules.map((s) => (
                    <li key={s.id} className="flex justify-between gap-4 py-3">
                      <div>
                        <p className="font-medium">
                          {s.class_name} · {s.subject_name}
                        </p>
                        <p className="text-sm text-text-secondary">
                          {String(s.start_time).slice(0, 5)}–
                          {String(s.end_time).slice(0, 5)}
                        </p>
                      </div>
                      <span className="text-sm capitalize text-text-secondary">
                        {s.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-sm text-text-muted">
                  No schedules today.
                </p>
              )}
              <Link
                className="text-sm font-medium text-primary"
                href="/schedules"
              >
                View schedules
              </Link>
            </article>
            <article className="space-y-3 rounded-card border border-border bg-white p-5">
              <h2>Upcoming Schedules</h2>
              {summary.upcoming_schedules?.length ? (
                <ul className="divide-y divide-border">
                  {summary.upcoming_schedules.slice(0, 5).map((s) => (
                    <li key={s.id} className="flex justify-between gap-4 py-3">
                      <div>
                        <p className="font-medium">
                          {s.class_name} · {s.subject_name}
                        </p>
                        <p className="text-sm text-text-secondary">
                          {String(s.schedule_date).slice(0, 10)} ·{" "}
                          {String(s.start_time).slice(0, 5)}
                        </p>
                      </div>
                      <span className="text-sm capitalize text-text-secondary">
                        {s.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-sm text-text-muted">
                  No upcoming schedules.
                </p>
              )}
              <Link
                className="text-sm font-medium text-primary"
                href="/schedules"
              >
                Manage schedules
              </Link>
            </article>
          </section>
          <section className="space-y-3">
            <h2>Recent Learning Records</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Class / Subject</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!summary.recent_learning_records?.length ? (
                  <TableEmpty colSpan={4} message="No learning activity yet." />
                ) : (
                  summary.recent_learning_records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        {String(r.schedule_date).slice(0, 10)}
                      </TableCell>
                      <TableCell>{r.student_full_name}</TableCell>
                      <TableCell>
                        {r.class_name} / {r.subject_name}
                      </TableCell>
                      <TableCell className="max-w-lg whitespace-normal">
                        {r.notes}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </section>
        </>
      )}
    </div>
  );
}
