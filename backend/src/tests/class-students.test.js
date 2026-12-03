import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../app.js";
import pool from "../config/database.js";

const BASE_URL = "/api/classes";

describe("Class Students API", () => {
  let subjectId;
  let classId;
  let studentId;
  let secondStudentId;

  const suffix = `${Date.now()}`;

  beforeAll(async () => {
    const subject = await request(app)
      .post("/api/subjects")
      .send({ name: `Test Subject ${suffix}` });

    expect(subject.status).toBe(201);
    subjectId = subject.body.data.id;

    const classResponse = await request(app)
      .post(BASE_URL)
      .send({ name: `Test Class ${suffix}`, subject_id: subjectId });
    console.log("Class response:", classResponse.body);
    expect(classResponse.status).toBe(201);
    classId = classResponse.body.data.class.id;

    const student1 = await request(app)
      .post("/api/students")
      .send({
        full_name: `Test Student One ${suffix}`,
        education_level: "SMA",
      });

    console.log("Student response:", student1.body);

    expect(student1.status).toBe(201);
    studentId = student1.body.data.id;

    const student2 = await request(app)
      .post("/api/students")
      .send({
        full_name: `Test Student Two ${suffix}`,
        education_level: "SMA",
      });

    expect(student2.status).toBe(201);
    secondStudentId = student2.body.data.id;

    console.log({ classId, studentId, secondStudentId });
  });

  afterAll(async () => {
    if (classId) {
      await pool.query("DELETE FROM class_students WHERE class_id = $1", [
        classId,
      ]);
      await pool.query("DELETE FROM classes WHERE id = $1", [classId]);
    }

    if (studentId) {
      await pool.query("DELETE FROM students WHERE id = $1", [studentId]);
    }

    if (secondStudentId) {
      await pool.query("DELETE FROM students WHERE id = $1", [secondStudentId]);
    }

    if (subjectId) {
      await pool.query("DELETE FROM subjects WHERE id = $1", [subjectId]);
    }

    await pool.end();
  });

  it("adds multiple students to a class", async () => {
    const response = await request(app)
      .post(`${BASE_URL}/${classId}/students`)
      .send({ student_ids: [studentId, secondStudentId] });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.class_students).toHaveLength(2);
  });

  it("rejects duplicate student IDs in the request", async () => {
    const response = await request(app)
      .post(`${BASE_URL}/${classId}/students`)
      .send({ student_ids: [studentId, studentId] });

    expect(response.status).toBe(400);
  });

  it("rejects adding a student who is already a class member", async () => {
    const response = await request(app)
      .post(`${BASE_URL}/${classId}/students`)
      .send({ student_ids: [studentId] });

    expect(response.status).toBe(409);
  });

  it("lists class students and filters by status", async () => {
    const response = await request(app).get(
      `${BASE_URL}/${classId}/students?status=active`,
    );

    expect(response.status).toBe(200);
    expect(response.body.data.class_students).toHaveLength(2);
    expect(
      response.body.data.class_students.every(
        (membership) => membership.status === "active",
      ),
    ).toBe(true);
  });

  it("updates a student's membership status", async () => {
    const response = await request(app)
      .patch(`${BASE_URL}/${classId}/students/${studentId}`)
      .send({ status: "inactive" });

    expect(response.status).toBe(200);
    expect(response.body.data.class_student.status).toBe("inactive");
  });

  it("deletes a student's membership", async () => {
    const response = await request(app).delete(
      `${BASE_URL}/${classId}/students/${secondStudentId}`,
    );

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.class_student.status).toBe("inactive");
  });

  it("returns 404 for a membership that does not exist", async () => {
    const response = await request(app).delete(
      `${BASE_URL}/${classId}/students/${studentId}`,
    );

    expect(response.status).toBe(404);
  });
});
