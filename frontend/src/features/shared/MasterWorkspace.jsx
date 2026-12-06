"use client";
import { useCallback, useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import Table, {
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { apiRequest } from "@/lib/api/client";
import { getAllStudents } from "@/features/students/services/apiStudentService";
import StudentDetailWorkspace from "@/features/students/components/StudentDetailWorkspace";
const take = (r, k) => r?.data?.[k] ?? r?.data ?? [];
export default function MasterWorkspace({ type }) {
  const [items, setItems] = useState([]),
    [related, setRelated] = useState([]),
    [subjects, setSubjects] = useState([]),
    [members, setMembers] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [edit, setEdit] = useState(null),
    [draft, setDraft] = useState({}),
    [busy, setBusy] = useState(false),
    [query, setQuery] = useState(""),
    [classId, setClassId] = useState(""),
    [selectedStudent, setSelectedStudent] = useState(null);
  const names = {
    students: "Students",
    subjects: "Subjects",
    classes: "Classes",
  };
  const singular = {
    students: "Student",
    subjects: "Subject",
    classes: "Class",
  };
  const fetchMaster = useCallback(async () => {
    if (type === "students") {
      const items = await getAllStudents();
      return { items, related: [] };
    }
    if (type === "classes") {
      const [classes, subjects, students] = await Promise.all([
        apiRequest("/classes"),
        apiRequest("/subjects"),
        getAllStudents(),
      ]);
      return {
        items: take(classes, "classes"),
        related: students,
        subjects: take(subjects, "subjects"),
      };
    }
    const subjects = await apiRequest("/subjects");
    return { items: take(subjects, "subjects"), related: [] };
  }, [type]);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchMaster();
      setItems(result.items);
      setRelated(result.related);
      setSubjects(result.subjects || []);
      if (type === "classes" && classId) {
        const memberships = await apiRequest(`/classes/${classId}/students`);
        setMembers(take(memberships, "class_students"));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchMaster, type, classId]);
  useEffect(() => {
    let active = true;
    fetchMaster()
      .then((result) => {
        if (active) {
          setItems(result.items);
          setRelated(result.related);
          setSubjects(result.subjects || []);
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
  }, [fetchMaster]);
  useEffect(() => {
    let active = true;
    if (type !== "classes" || !classId) return;
    apiRequest(`/classes/${classId}/students`)
      .then((r) => {
        if (active) setMembers(take(r, "class_students"));
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [type, classId]);
  const title = names[type];
  function reset() {
    setEdit(null);
    setDraft(
      type === "students"
        ? { full_name: "", education_level: "" }
        : type === "classes"
          ? { name: "", subject_id: "" }
          : { name: "" },
    );
  }
  async function save(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const payload =
      type === "classes"
        ? { ...draft, subject_id: String(draft.subject_id) }
        : draft;
    try {
      if (edit)
        await apiRequest(`/${type}/${edit.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      else
        await apiRequest(`/${type}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      setNotice(
        `${singular[type]} ${edit ? "updated" : "created"} successfully.`,
      );
      reset();
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(item) {
    if (
      !window.confirm(
        `Delete ${type === "students" ? item.full_name : item.name}? This action may be blocked when related records exist.`,
      )
    )
      return;
    try {
      await apiRequest(`/${type}/${item.id}`, { method: "DELETE" });
      setNotice(`${title.slice(0, -1)} deleted successfully.`);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function setStudentStatus(item, status) {
    try {
      await apiRequest(`/students/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setNotice(
        `Student ${status === "active" ? "reactivated" : "deactivated"} successfully.`,
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function addMember(e) {
    e.preventDefault();
    const sid = e.currentTarget.student.value;
    if (!classId || !sid) return;
    try {
      await apiRequest(`/classes/${classId}/students`, {
        method: "POST",
        body: JSON.stringify({ student_ids: [sid] }),
      });
      setNotice("Student added to class successfully.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function changeMember(m) {
    try {
      await apiRequest(`/classes/${classId}/students/${m.student_id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: m.status === "active" ? "inactive" : "active",
        }),
      });
      setNotice("Class membership updated.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  const visible = items.filter((x) =>
    (type === "students" ? x.full_name : x.name)
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  if (type === "students" && selectedStudent) {
    return (
      <StudentDetailWorkspace
        student={items.find((item) => String(item.id) === String(selectedStudent.id)) || selectedStudent}
        onBack={() => setSelectedStudent(null)}
      />
    );
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={
          type === "classes"
            ? "Manage classes, subjects, and student memberships."
            : type === "students"
              ? "Manage student profiles and status."
              : "Manage your subject list."
        }
      />
      {notice && (
        <p
          role="status"
          className="rounded-control bg-success-soft px-4 py-3 text-success"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-control bg-danger-soft px-4 py-3 text-danger"
        >
          {error}{" "}
          <button className="ml-2 underline" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {type === "classes" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_2fr]">
          <form
            onSubmit={save}
            className="space-y-4 rounded-card border border-border bg-white p-5"
          >
            <h2>{edit ? "Edit Class" : "Add Class"}</h2>
            <label className="block space-y-1.5 text-sm font-medium">
              Class Name
              <Input
                value={draft.name || ""}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                required
                maxLength={50}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              Subject
              <Select
                value={draft.subject_id || ""}
                onChange={(e) =>
                  setDraft({ ...draft, subject_id: e.target.value })
                }
                options={subjects.map((x) => ({
                  value: String(x.id),
                  label: x.name,
                }))}
                placeholder="Select a subject"
                required
              />
            </label>
            <div className="flex gap-2">
              <Button type="submit" loading={busy}>
                {edit ? "Save Changes" : "Add Class"}
              </Button>
              {edit && (
                <Button variant="secondary" onClick={reset}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
          <section className="space-y-3">
            <Input
              placeholder="Search classes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search classes"
            />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Members</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableEmpty colSpan={4} message="Loading classes…" />
                ) : !visible.length ? (
                  <TableEmpty colSpan={4} message="No classes found." />
                ) : (
                  visible.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>{c.name}</TableCell>
                      <TableCell>
                        {subjects.find(
                          (s) => String(s.id) === String(c.subject_id),
                        )?.name || `Subject ${c.subject_id}`}
                      </TableCell>
                      <TableCell>{c.students?.length || 0}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setClassId(String(c.id));
                              setEdit(c);
                              setDraft({
                                name: c.name,
                                subject_id: String(c.subject_id),
                              });
                            }}
                          >
                            Manage
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => remove(c)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </section>
        </div>
      )}
      {type === "classes" && classId && (
        <section className="space-y-3 rounded-card border border-border bg-white p-5">
          <h2>Class Members</h2>
          <form
            onSubmit={addMember}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <Select
              name="student"
              aria-label="Student to add"
              options={related
                .filter(
                  (s) =>
                    !members.some((m) => String(m.student_id) === String(s.id)),
                )
                .map((s) => ({ value: String(s.id), label: s.full_name }))}
              placeholder="Select a student"
              required
            />
            <Button type="submit">Add Member</Button>
          </form>
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between border-t border-border py-3"
            >
              <div>
                <p className="font-medium">{m.student_full_name}</p>
                <Badge variant={m.status === "active" ? "success" : "neutral"}>
                  {m.status}
                </Badge>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => changeMember(m)}
              >
                {m.status === "active"
                  ? "Deactivate membership"
                  : "Reactivate membership"}
              </Button>
            </div>
          ))}
          {!members.length && (
            <p className="text-sm text-text-muted">
              No students are enrolled in this class.
            </p>
          )}
        </section>
      )}
      {type !== "classes" && (
        <>
          <form
            onSubmit={save}
            className="grid gap-4 rounded-card border border-border bg-white p-5 sm:grid-cols-[1fr_auto_auto] sm:items-end"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {type === "students" ? (
                <>
                  <label className="space-y-1.5 text-sm font-medium">
                    Full Name
                    <Input
                      value={draft.full_name || ""}
                      onChange={(e) =>
                        setDraft({ ...draft, full_name: e.target.value })
                      }
                      required
                      maxLength={150}
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    School Name
                    <Input
                      value={draft.education_level || ""}
                      onChange={(e) =>
                        setDraft({ ...draft, education_level: e.target.value })
                      }
                      required
                      maxLength={30}
                    />
                  </label>
                </>
              ) : (
                <label className="space-y-1.5 text-sm font-medium">
                  Subject Name
                  <Input
                    value={draft.name || ""}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                    required
                    maxLength={100}
                  />
                </label>
              )}
            </div>
            <Button type="submit" loading={busy}>
              {edit
                ? "Save Changes"
                : `Add ${type === "students" ? "Student" : "Subject"}`}
            </Button>
            {edit && (
              <Button variant="secondary" onClick={reset}>
                Cancel
              </Button>
            )}
          </form>
          <Input
            placeholder={`Search ${title.toLowerCase()}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={`Search ${title.toLowerCase()}`}
          />
          <Table>
            <TableHeader>
              <TableRow>
                {type === "students" ? (
                  <>
                    <TableHead>Name</TableHead>
                    <TableHead>School Name</TableHead>
                    <TableHead>Status</TableHead>
                  </>
                ) : (
                  <TableHead>Subject</TableHead>
                )}
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableEmpty
                  colSpan={type === "students" ? 4 : 2}
                  message={`Loading ${title.toLowerCase()}…`}
                />
              ) : !visible.length ? (
                <TableEmpty
                  colSpan={type === "students" ? 4 : 2}
                  message={`No ${title.toLowerCase()} found.`}
                />
              ) : (
                visible.map((item) => (
                  <TableRow key={item.id}>
                    {type === "students" ? (
                      <>
                        <TableCell>{item.full_name}</TableCell>
                        <TableCell>{item.education_level}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.status === "active" ? "success" : "neutral"
                            }
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                      </>
                    ) : (
                      <TableCell>{item.name}</TableCell>
                    )}
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        {type === "students" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setSelectedStudent(item)}
                          >
                            View Details
                          </Button>
                        )}
                        {type === "students" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setStudentStatus(
                                item,
                                item.status === "active"
                                  ? "inactive"
                                  : "active",
                              )
                            }
                          >
                            {item.status === "active"
                              ? "Deactivate"
                              : "Reactivate"}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setEdit(item);
                            setDraft(
                              type === "students"
                                ? {
                                    full_name: item.full_name,
                                    education_level: item.education_level,
                                  }
                                : { name: item.name },
                            );
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => remove(item)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </>
      )}
    </div>
  );
}
