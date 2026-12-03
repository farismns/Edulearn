import { afterAll, test, expect } from "vitest";
import pool from "../config/database.js";

afterAll(async () => {
  await pool.end();
});

test("connects to the test database", async () => {
  const result = await pool.query("SELECT current_database() AS database_name");

  expect(result.rows[0].database_name).toBe("edulearn_test");
});
