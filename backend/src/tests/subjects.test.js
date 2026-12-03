import { afterAll, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";
import pool from "../config/database.js";

let createdSubjectId;

afterAll(async () => {
  // Bersihkan data jika test gagal sebelum endpoint DELETE.
  if (createdSubjectId) {
    await pool.query("DELETE FROM subjects WHERE id = $1", [createdSubjectId]);
  }

  await pool.end();
});

test("creates, reads, updates, lists, and deletes a subject", async () => {
  const uniqueName = `Test Subject ${Date.now()}`;

  // Create
  const createResponse = await request(app)
    .post("/api/subjects")
    .send({ name: uniqueName });

  expect(createResponse.status).toBe(201);
  expect(createResponse.body.success).toBe(true);
  expect(createResponse.body.data.name).toBe(uniqueName);

  createdSubjectId = createResponse.body.data.id;

  // Read by ID
  const getResponse = await request(app).get(
    `/api/subjects/${createdSubjectId}`,
  );

  expect(getResponse.status).toBe(200);
  expect(getResponse.body.data.name).toBe(uniqueName);

  // Update
  const updatedName = `${uniqueName} Updated`;
  const updateResponse = await request(app)
    .patch(`/api/subjects/${createdSubjectId}`)
    .send({ name: updatedName });

  expect(updateResponse.status).toBe(200);
  expect(updateResponse.body.data.name).toBe(updatedName);

  // List
  const listResponse = await request(app).get("/api/subjects");

  expect(listResponse.status).toBe(200);
  expect(
    listResponse.body.data.some(
      (subject) => String(subject.id) === String(createdSubjectId),
    ),
  ).toBe(true);

  // Delete
  const deleteResponse = await request(app).delete(
    `/api/subjects/${createdSubjectId}`,
  );

  expect(deleteResponse.status).toBe(200);
  expect(String(deleteResponse.body.data.id)).toBe(String(createdSubjectId));

  createdSubjectId = null;

  // Verify deleted subject is no longer found
  const missingResponse = await request(app).get(
    `/api/subjects/${createResponse.body.data.id}`,
  );

  expect(missingResponse.status).toBe(404);
});

test("rejects subject creation with an invalid name", async () => {
  const response = await request(app)
    .post("/api/subjects")
    .send({ name: "   " });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

test("rejects invalid subject ID", async () => {
  const response = await request(app).get("/api/subjects/abc");

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

test("returns 404 for a subject that does not exist", async () => {
  const response = await request(app).get("/api/subjects/999999999");

  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
});
