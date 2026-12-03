import { afterAll, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";
import pool from "../config/database.js";

let createdStudentId;

afterAll(async () => {
  // Bersihkan data jika test berhenti sebelum proses DELETE endpoint.
  if (createdStudentId) {
    await pool.query("DELETE FROM students WHERE id = $1", [createdStudentId]);
  }

  await pool.end();
});

test("creates, reads, updates, lists, and deletes a student", async () => {
  const uniqueName = `Test Student ${Date.now()}`;

  // Create
  const createResponse = await request(app).post("/api/students").send({
    full_name: uniqueName,
    education_level: "SMA",
  });

  expect(createResponse.status).toBe(201);
  expect(createResponse.body.success).toBe(true);
  expect(createResponse.body.data.full_name).toBe(uniqueName);

  createdStudentId = createResponse.body.data.id;

  // Read by ID
  const getResponse = await request(app).get(
    `/api/students/${createdStudentId}`,
  );

  expect(getResponse.status).toBe(200);
  expect(getResponse.body.data.id).toBe(createdStudentId);

  // Update
  const updatedName = `${uniqueName} Updated`;
  const updateResponse = await request(app)
    .patch(`/api/students/${createdStudentId}`)
    .send({ full_name: updatedName });

  expect(updateResponse.status).toBe(200);
  expect(updateResponse.body.data.full_name).toBe(updatedName);

  // List, using search to locate only this test's record
  const listResponse = await request(app)
    .get("/api/students")
    .query({ search: updatedName });

  expect(listResponse.status).toBe(200);
  expect(
    listResponse.body.data.students.some(
      (student) => String(student.id) === String(createdStudentId),
    ),
  ).toBe(true);

  // Delete
  const deleteResponse = await request(app).delete(
    `/api/students/${createdStudentId}`,
  );

  expect(deleteResponse.status).toBe(200);
  expect(deleteResponse.body.data.id).toBe(createdStudentId);

  createdStudentId = null;

  // Verify deleted record is no longer found
  const missingResponse = await request(app).get(
    `/api/students/${createResponse.body.data.id}`,
  );

  expect(missingResponse.status).toBe(404);
});

test("rejects student creation with invalid input", async () => {
  const response = await request(app).post("/api/students").send({
    full_name: "   ",
    education_level: "SMA",
  });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

test("rejects invalid student ID", async () => {
  const response = await request(app).get("/api/students/abc");

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

test("returns 404 when student does not exist", async () => {
  const response = await request(app).get("/api/students/999999999");

  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
});
