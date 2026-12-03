import { afterAll, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";
import pool from "../config/database.js";

let createdClassId;
let createdSubjectId;

afterAll(async () => {
  // Bersihkan jika test gagal sebelum endpoint DELETE dijalankan.
  if (createdClassId) {
    await pool.query("DELETE FROM classes WHERE id = $1", [createdClassId]);
  }

  if (createdSubjectId) {
    await pool.query("DELETE FROM subjects WHERE id = $1", [createdSubjectId]);
  }

  await pool.end();
});

test("creates, reads, updates, lists, and deletes a class", async () => {
  const uniqueSuffix = Date.now();

  // Buat subject sebagai prasyarat class.
  const subjectResponse = await request(app)
    .post("/api/subjects")
    .send({ name: `Test Subject ${uniqueSuffix}` });

  expect(subjectResponse.status).toBe(201);
  createdSubjectId = subjectResponse.body.data.id;

  const className = `Test Class ${uniqueSuffix}`;

  // Create
  const createResponse = await request(app).post("/api/classes").send({
    name: className,
    subject_id: createdSubjectId,
  });

  expect(createResponse.status).toBe(201);
  expect(createResponse.body.success).toBe(true);
  expect(createResponse.body.data.class.name).toBe(className);

  createdClassId = createResponse.body.data.class.id;

  // Read by ID
  const getResponse = await request(app).get(`/api/classes/${createdClassId}`);

  expect(getResponse.status).toBe(200);
  expect(getResponse.body.data.class.name).toBe(className);

  // Update
  const updatedName = `${className} Updated`;
  const updateResponse = await request(app)
    .patch(`/api/classes/${createdClassId}`)
    .send({ name: updatedName });

  expect(updateResponse.status).toBe(200);
  expect(updateResponse.body.data.class.name).toBe(updatedName);

  // List
  const listResponse = await request(app)
    .get("/api/classes")
    .query({ search: updatedName });

  expect(listResponse.status).toBe(200);
  expect(
    listResponse.body.data.classes.some(
      (item) => String(item.id) === String(createdClassId),
    ),
  ).toBe(true);

  // Delete class, then verify it's gone
  const deleteResponse = await request(app).delete(
    `/api/classes/${createdClassId}`,
  );

  expect(deleteResponse.status).toBe(200);
  expect(String(deleteResponse.body.data.class.id)).toBe(
    String(createdClassId),
  );

  createdClassId = null;

  const missingResponse = await request(app).get(
    `/api/classes/${createResponse.body.data.class.id}`,
  );

  expect(missingResponse.status).toBe(404);

  // Subject can now be deleted because its class has been removed.
  const deleteSubjectResponse = await request(app).delete(
    `/api/subjects/${createdSubjectId}`,
  );

  expect(deleteSubjectResponse.status).toBe(200);
  createdSubjectId = null;
});

test("rejects class creation with invalid input", async () => {
  const response = await request(app)
    .post("/api/classes")
    .send({ name: "   ", subject_id: "1" });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

test("returns 404 when the referenced subject does not exist", async () => {
  const response = await request(app).post("/api/classes").send({
    name: "Test Class With Missing Subject",
    subject_id: "9223372036854775807",
  });

  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
});

test("rejects an invalid class ID", async () => {
  const response = await request(app).get("/api/classes/abc");

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

test("returns 404 for a class that does not exist", async () => {
  const response = await request(app).get("/api/classes/999999999");

  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
});
