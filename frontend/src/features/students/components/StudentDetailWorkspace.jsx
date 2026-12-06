"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Input from "@/components/ui/Input";
import Table, {
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { apiRequest } from "@/lib/api/client";

const take = (response, key) => response?.data?.[key] ?? response?.data ?? [];

export default function StudentDetailWorkspace({ student, onBack }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportSuccess, setReportSuccess] = useState("");

  const load = useCallback(async () => {
    const [classResponse, learningResponse] = await Promise.all([
      apiRequest("/classes"),
      apiRequest(`/learning-records?student_id=${student.id}`),
    ]);
    const classes = take(classResponse, "classes");
    const membershipResponses = await Promise.all(
      classes.map((item) => apiRequest(`/classes/${item.id}/students`)),
    );
    const memberships = membershipResponses.flatMap((response, index) =>
      take(response, "class_students")
        .filter((membership) => String(membership.student_id) === String(student.id))
        .map((membership) => ({ ...membership, class_name: classes[index].name })),
    );
    const paymentResponses = await Promise.all(
      memberships.map((membership) =>
        apiRequest(`/payments?class_student_id=${membership.id}`),
      ),
    );
    return {
      memberships,
      learningRecords: take(learningResponse, "learning_records"),
      payments: paymentResponses.flatMap((response) => take(response, "payments")),
    };
  }, [student.id]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setDetail(await load());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((result) => { if (active) setDetail(result); })
      .catch((e) => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [load]);

  async function downloadReport(event) {
    event.preventDefault();
    setReportError("");
    setReportSuccess("");
    if (!from || !to || from > to) {
      setReportError("Choose a valid date range. The start date must be on or before the end date.");
      return;
    }
    setReportBusy(true);
    try {
      const query = new URLSearchParams({ from, to });
      const file = await apiRequest(`/students/${student.id}/reports/learning?${query}`);
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `learning-report-${student.id}-${from}-to-${to}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setReportSuccess("Learning report downloaded successfully.");
    } catch (e) {
      setReportError(e.message);
    } finally {
      setReportBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={student.full_name}
        description="Student profile, class memberships, learning history, and payment history."
        actions={<Button variant="secondary" onClick={onBack}><ArrowLeft size={16} />Back to Students</Button>}
      />

      <section className="grid gap-4 rounded-card border border-border bg-white p-4 sm:grid-cols-2 sm:p-6">
        <div>
          <p className="text-sm text-text-secondary">Student Name</p>
          <p className="mt-1 break-words font-medium text-text-primary">{student.full_name}</p>
        </div>
        <div>
          <p className="text-sm text-text-secondary">School Name</p>
          <p className="mt-1 break-words font-medium text-text-primary">{student.education_level || "Not provided"}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-sm text-text-secondary">Status</p>
          <div className="mt-1"><Badge variant={student.status === "active" ? "success" : "neutral"}>{student.status}</Badge></div>
        </div>
      </section>

      {error && <div role="alert" className="rounded-control border border-danger/30 bg-danger-soft p-4 text-sm text-danger"><p>{error}</p><Button className="mt-3" variant="secondary" onClick={refresh}><RefreshCw size={15} />Try again</Button></div>}

      {loading ? <div role="status" className="rounded-card border border-border bg-white p-8 text-center text-text-secondary">Loading student history…</div> : detail && <>
        <section className="space-y-3">
          <h2>Class Membership</h2>
          <Table><TableHeader><TableRow><TableHead>Class</TableHead><TableHead>Enrolled</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>
            {!detail.memberships.length ? <TableEmpty colSpan={3} message="This student has no class memberships." /> : detail.memberships.map((membership) => <TableRow key={membership.id}><TableCell>{membership.class_name}</TableCell><TableCell>{String(membership.enrolled_at).slice(0, 10)}</TableCell><TableCell><Badge variant={membership.status === "active" ? "success" : "neutral"}>{membership.status}</Badge></TableCell></TableRow>)}
          </TableBody></Table>
        </section>

        <section className="space-y-3">
          <h2>Learning History</h2>
          <Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Class</TableHead><TableHead>Time</TableHead><TableHead>Learning Notes</TableHead></TableRow></TableHeader><TableBody>
            {!detail.learningRecords.length ? <TableEmpty colSpan={4} message="No learning history is available for this student." /> : detail.learningRecords.map((record) => <TableRow key={record.id}><TableCell>{String(record.schedule_date).slice(0, 10)}</TableCell><TableCell>{record.class_name}</TableCell><TableCell>{String(record.start_time).slice(0, 5)} - {String(record.end_time).slice(0, 5)}</TableCell><TableCell className="min-w-56 whitespace-normal">{record.notes}</TableCell></TableRow>)}
          </TableBody></Table>
        </section>

        <section className="space-y-3">
          <h2>Payment History</h2>
          <Table><TableHeader><TableRow><TableHead>Payment Date</TableHead><TableHead>Class</TableHead><TableHead>Membership Reference</TableHead></TableRow></TableHeader><TableBody>
            {!detail.payments.length ? <TableEmpty colSpan={3} message="No payment history is available for this student." /> : detail.payments.map((payment) => <TableRow key={payment.id}><TableCell>{String(payment.payment_date).slice(0, 10)}</TableCell><TableCell>{payment.class_name}</TableCell><TableCell>{payment.class_student_id}</TableCell></TableRow>)}
          </TableBody></Table>
        </section>

        <section className="rounded-card border border-border bg-white p-4 sm:p-6">
          <h2>PDF Learning Report</h2>
          <p className="mt-1 text-sm text-text-secondary">Download this student’s learning records for a selected date range.</p>
          <form onSubmit={downloadReport} className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="space-y-1.5"><span className="text-sm font-medium text-text-primary">From</span><Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} required /></label>
            <label className="space-y-1.5"><span className="text-sm font-medium text-text-primary">To</span><Input type="date" value={to} onChange={(event) => setTo(event.target.value)} required /></label>
            <Button type="submit" loading={reportBusy}><Download size={16} />Download PDF</Button>
          </form>
          {reportError && <p role="alert" className="mt-3 text-sm text-danger">{reportError}</p>}
          {reportSuccess && <p role="status" className="mt-3 text-sm text-success">{reportSuccess}</p>}
        </section>
      </>}
    </div>
  );
}
