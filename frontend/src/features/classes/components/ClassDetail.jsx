"use client";

import { ArrowLeft, Pencil, Trash2, UserPlus } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table, {
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
} from "@/components/ui/Table";

export default function ClassDetail({
  classData,
  subjectName,
  members,
  getStudentName,
  onBack,
  onEdit,
  onDelete,
  onAddStudent,
  onChangeMembership,
}) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Class Details"
        description="View class information and manage student memberships."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onEdit}>
              <Pencil size={16} />
              Edit
            </Button>

            <Button variant="danger" onClick={onDelete}>
              <Trash2 size={16} />
              Delete
            </Button>
          </div>
        }
      />

      {/* Back Button */}
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft size={16} />
        Back to Classes
      </Button>

      {/* Class Information */}
      <section className="space-y-4 rounded-xl border border-border bg-white p-4 sm:p-6">
        <div>
          <h2 className="break-words text-lg font-semibold">
            {classData.name}
          </h2>
        </div>

        <div>
          <p className="text-sm text-text-secondary">Subject</p>
          <p className="mt-1 font-medium">{subjectName}</p>
        </div>
      </section>

      {/* Enrolled Students */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">
            Enrolled Students ({members.length})
          </h2>

          <Button onClick={onAddStudent}>
            <UserPlus size={16} />
            Add Student
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Membership Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {members.length === 0 ? (
              <TableEmpty
                colSpan={3}
                message="No students are enrolled in this class yet."
              />
            ) : (
              members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">
                    {getStudentName(member.studentId)}
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        member.status === "active" ? "success" : "neutral"
                      }
                    >
                      {member.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onChangeMembership(member)}
                    >
                      {member.status === "active" ? "Deactivate" : "Reactivate"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
