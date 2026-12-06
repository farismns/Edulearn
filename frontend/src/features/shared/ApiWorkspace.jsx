"use client";

import { useCallback, useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Dialog from "@/components/ui/Dialog";
import Table, {
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import {
  getSchedules,
  createSchedule,
  updateSchedule,
} from "@/features/schedules/services/scheduleService";
import {
  getLearningRecords,
  createLearningRecord,
  updateLearningRecord,
} from "@/features/learningRecords/services/learningRecordService";
import {
  getPayments,
  createPayment,
  updatePayment,
} from "@/features/payments/services/paymentService";
import { apiRequest } from "@/lib/api/client";

const shape = (payload, key) => payload?.data?.[key] ?? payload?.data ?? [];

function useRemote(load) {
  const [data, setData] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setData(await load());
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [load]);
  useEffect(() => {
    let active = true;
    load()
      .then((next) => {
        if (active) setData(next);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [load]);
  return { data, setData, busy, error, refresh };
}

function PageState({ busy, error, retry, children }) {
  if (busy)
    return (
      <div
        role="status"
        className="rounded-card border border-border bg-white p-8 text-center text-text-secondary"
      >
        Loading data…
      </div>
    );
  if (error)
    return (
      <div
        role="alert"
        className="rounded-card border border-danger/30 bg-danger-soft p-6 text-danger"
      >
        <p>{error}</p>
        <Button className="mt-4" variant="secondary" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  return children;
}

function Notice({ message, error }) {
  return message ? (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-control px-4 py-3 text-sm ${error ? "bg-danger-soft text-danger" : "bg-success-soft text-success"}`}
    >
      {message}
    </p>
  ) : null;
}
function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      {children}
    </label>
  );
}

function SchedulesWorkspace() {
  const load = useCallback(async () => {
    const [scheduleData, classData] = await Promise.all([
      getSchedules(),
      apiRequest("/classes"),
    ]);
    return {
      schedules: shape(scheduleData, "schedules"),
      classes: shape(classData, "classes"),
    };
  }, []);
  const remote = useRemote(load);
  const { schedules = [], classes = [] } = remote.data;
  const [draft, setDraft] = useState({
    class_id: "",
    schedule_date: "",
    start_time: "09:00",
    end_time: "10:00",
  });
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setNotice("");
    setStatus("");
    if (
      !draft.class_id ||
      !draft.schedule_date ||
      !draft.start_time ||
      !draft.end_time
    )
      return setStatus("Complete every schedule field.");
    if (draft.end_time <= draft.start_time)
      return setStatus("End time must be later than start time.");
    setSaving(true);
    try {
      await createSchedule({ ...draft, class_id: String(draft.class_id) });
      setNotice("Schedule created successfully.");
      await remote.refresh();
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSaving(false);
    }
  }
  async function setScheduleStatus(id, value) {
    try {
      await updateSchedule(id, { status: value });
      await remote.refresh();
      setNotice("Schedule updated successfully.");
    } catch (e) {
      setStatus(e.message);
    }
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedules"
        description="Create class sessions and update their status."
      />
      <Notice message={notice} />
      <Notice message={status} error />
      <PageState {...remote} retry={remote.refresh}>
        <form
          onSubmit={submit}
          className="grid gap-4 rounded-card border border-border bg-white p-5 md:grid-cols-5 md:items-end"
        >
          <Field label="Class">
            <Select
              aria-label="Class"
              value={draft.class_id}
              onChange={(e) => setDraft({ ...draft, class_id: e.target.value })}
              options={classes.map((c) => ({
                value: String(c.id),
                label: c.name,
              }))}
              placeholder="Select a class"
              required
            />
          </Field>
          <Field label="Schedule Date">
            <Input
              type="date"
              value={draft.schedule_date}
              onChange={(e) =>
                setDraft({ ...draft, schedule_date: e.target.value })
              }
              required
            />
          </Field>
          <Field label="Start Time">
            <Input
              type="time"
              value={draft.start_time}
              onChange={(e) =>
                setDraft({ ...draft, start_time: e.target.value })
              }
              required
            />
          </Field>
          <Field label="End Time">
            <Input
              type="time"
              value={draft.end_time}
              onChange={(e) => setDraft({ ...draft, end_time: e.target.value })}
              required
            />
          </Field>
          <Button type="submit" loading={saving}>
            Add Schedule
          </Button>
        </form>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Update status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!schedules.length ? (
              <TableEmpty
                colSpan={5}
                message="No schedules yet. Create a schedule above."
              />
            ) : (
              schedules.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{String(s.schedule_date).slice(0, 10)}</TableCell>
                  <TableCell>
                    {classes.find((c) => String(c.id) === String(s.class_id))
                      ?.name || `Class ${s.class_id}`}
                  </TableCell>
                  <TableCell>
                    {String(s.start_time).slice(0, 5)}–
                    {String(s.end_time).slice(0, 5)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        s.status === "completed"
                          ? "success"
                          : s.status === "cancelled"
                            ? "danger"
                            : "info"
                      }
                    >
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Select
                      aria-label={`Status for schedule ${s.id}`}
                      value={s.status}
                      onChange={(e) => setScheduleStatus(s.id, e.target.value)}
                      options={["scheduled", "completed", "cancelled"].map(
                        (x) => ({
                          value: x,
                          label: x[0].toUpperCase() + x.slice(1),
                        }),
                      )}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </PageState>
    </div>
  );
}

function LearningWorkspace() {
  const load = useCallback(async () => {
    const [lr, sch, students, classes] = await Promise.all([
      getLearningRecords(),
      getSchedules(),
      apiRequest("/students?limit=10&page=1"),
      apiRequest("/classes"),
    ]);
    return {
      records: shape(lr, "learning_records"),
      schedules: shape(sch, "schedules"),
      students: shape(students, "students"),
      classes: shape(classes, "classes"),
    };
  }, []);
  const remote = useRemote(load);
  const {
    records = [],
    schedules = [],
    students = [],
    classes = [],
  } = remote.data;
  const [members, setMembers] = useState([]);
  const [draft, setDraft] = useState({
    schedule_id: "",
    student_id: "",
    notes: "",
  });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [editingNotes, setEditingNotes] = useState("");
  const [editError, setEditError] = useState("");
  const selectedSchedule = schedules.find(
    (s) => String(s.id) === String(draft.schedule_id),
  );
  async function chooseSchedule(id) {
    setDraft({ ...draft, schedule_id: id, student_id: "" });
    setMembers([]);
    setError("");
    const schedule = schedules.find((s) => String(s.id) === String(id));
    if (!schedule) return;
    try {
      const response = await apiRequest(
        `/classes/${schedule.class_id}/students`,
      );
      setMembers(shape(response, "class_students"));
    } catch (e) {
      setError(e.message);
    }
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!draft.schedule_id || !draft.student_id || !draft.notes.trim())
      return setError(
        "Choose a schedule and student, then add learning notes.",
      );
    setSaving(true);
    try {
      await createLearningRecord({
        ...draft,
        schedule_id: String(draft.schedule_id),
        student_id: String(draft.student_id),
        notes: draft.notes.trim(),
      });
      setDraft({ ...draft, notes: "" });
      setNotice("Learning record saved successfully.");
      await remote.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }
  function openEdit(record) {
    setEditingRecord(record);
    setEditingNotes(record.notes);
    setEditError("");
  }
  async function saveNotes() {
    const notes = editingNotes.trim();
    if (!notes) {
      setEditError("Learning notes are required.");
      return;
    }
    setSaving(true);
    setEditError("");
    try {
      await updateLearningRecord(editingRecord.id, { notes });
      setEditingRecord(null);
      setNotice("Learning notes updated successfully.");
      await remote.refresh();
    } catch (e) {
      setEditError(e.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning Records"
        description="Record notes for students in a scheduled class."
      />
      <Notice message={notice} />
      <Notice message={error} error />
      <PageState {...remote} retry={remote.refresh}>
        <form
          onSubmit={submit}
          className="grid gap-4 rounded-card border border-border bg-white p-5 md:grid-cols-3 md:items-end"
        >
          <Field label="Schedule">
            <Select
              value={draft.schedule_id}
              onChange={(e) => chooseSchedule(e.target.value)}
              options={schedules.map((s) => ({
                value: String(s.id),
                label: `${String(s.schedule_date).slice(0, 10)} · ${classes.find((c) => String(c.id) === String(s.class_id))?.name || `Class ${s.class_id}`} · ${s.status}`,
              }))}
              placeholder="Select a schedule"
              required
            />
          </Field>
          <Field label="Student">
            <Select
              value={draft.student_id}
              onChange={(e) =>
                setDraft({ ...draft, student_id: e.target.value })
              }
              options={members.map((m) => ({
                value: String(m.student_id),
                label: m.student_full_name || m.full_name,
              }))}
              placeholder={
                selectedSchedule
                  ? "Select a class member"
                  : "Choose a schedule first"
              }
              disabled={!selectedSchedule}
              required
            />
          </Field>
          <div className="md:col-span-3">
            <Field label="Learning Notes">
              <Textarea
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                rows={3}
                placeholder="Topics covered and learning notes"
                required
              />
            </Field>
          </div>
          <Button type="submit" loading={saving}>
            Save Learning Record
          </Button>
        </form>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!records.length ? (
              <TableEmpty colSpan={5} message="No learning records yet." />
            ) : (
              records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{String(r.schedule_date).slice(0, 10)}</TableCell>
                  <TableCell>
                    {students.find((s) => String(s.id) === String(r.student_id))
                      ?.full_name || `Student ${r.student_id}`}
                  </TableCell>
                  <TableCell>
                    {classes.find((c) => String(c.id) === String(r.class_id))
                      ?.name || `Class ${r.class_id}`}
                  </TableCell>
                  <TableCell className="max-w-xl whitespace-normal">
                    {r.notes}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openEdit(r)}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <Dialog
          open={Boolean(editingRecord)}
          onClose={() => {
            if (!saving) setEditingRecord(null);
          }}
          onConfirm={saveNotes}
          title="Edit Learning Notes"
          description={
            editingRecord
              ? `Update notes for ${students.find((s) => String(s.id) === String(editingRecord.student_id))?.full_name || `Student ${editingRecord.student_id}`} on ${String(editingRecord.schedule_date).slice(0, 10)}.`
              : undefined
          }
          confirmText="Save Notes"
          closeOnConfirm={false}
          loading={saving}
        >
          <div className="space-y-3">
            {editError && (
              <p
                role="alert"
                className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger"
              >
                {editError}
              </p>
            )}
            <Textarea
              label="Learning Notes"
              value={editingNotes}
              onChange={(e) => setEditingNotes(e.target.value)}
              rows={7}
              required
              autoFocus
            />
          </div>
        </Dialog>
      </PageState>
    </div>
  );
}

function PaymentsWorkspace() {
  const load = useCallback(async () => {
    const [p, c] = await Promise.all([getPayments(), apiRequest("/classes")]);
    const classes = shape(c, "classes");
    const memberships = await Promise.all(
      classes.map(async (cl) => {
        const r = await apiRequest(`/classes/${cl.id}/students`);
        return shape(r, "class_students").map((m) => ({
          ...m,
          class_id: cl.id,
          class_name: cl.name,
        }));
      }),
    );
    return { payments: shape(p, "payments"), memberships: memberships.flat() };
  }, []);
  const remote = useRemote(load);
  const { payments = [], memberships = [] } = remote.data;
  const [draft, setDraft] = useState({
    class_student_id: "",
    payment_date: "",
  });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!draft.class_student_id || !draft.payment_date)
      return setError("Select a class membership and payment date.");
    setSaving(true);
    try {
      await createPayment({
        class_student_id: String(draft.class_student_id),
        payment_date: draft.payment_date,
      });
      setNotice("Payment recorded successfully.");
      await remote.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Record payment dates against a student’s class membership."
      />
      <Notice message={notice} />
      <Notice message={error} error />
      <PageState {...remote} retry={remote.refresh}>
        <form
          onSubmit={submit}
          className="grid gap-4 rounded-card border border-border bg-white p-5 sm:grid-cols-[1fr_220px_auto] sm:items-end"
        >
          <Field label="Student and Class Membership">
            <Select
              value={draft.class_student_id}
              onChange={(e) =>
                setDraft({ ...draft, class_student_id: e.target.value })
              }
              options={memberships.map((m) => ({
                value: String(m.id),
                label: `${m.student_full_name || m.full_name} — ${m.class_name}`,
              }))}
              placeholder="Select a membership"
              required
            />
          </Field>
          <Field label="Payment Date">
            <Input
              type="date"
              value={draft.payment_date}
              onChange={(e) =>
                setDraft({ ...draft, payment_date: e.target.value })
              }
              required
            />
          </Field>
          <Button type="submit" loading={saving}>
            Record Payment
          </Button>
        </form>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Membership</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!payments.length ? (
              <TableEmpty
                colSpan={4}
                message="No payments have been recorded."
              />
            ) : (
              payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{String(p.payment_date).slice(0, 10)}</TableCell>
                  <TableCell>{p.student_full_name}</TableCell>
                  <TableCell>{p.class_name}</TableCell>
                  <TableCell>{p.class_student_id}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </PageState>
    </div>
  );
}

export default function ApiWorkspace({ type }) {
  return type === "schedules" ? (
    <SchedulesWorkspace />
  ) : type === "learning-records" ? (
    <LearningWorkspace />
  ) : (
    <PaymentsWorkspace />
  );
}
