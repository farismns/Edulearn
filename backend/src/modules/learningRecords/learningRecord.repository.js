import pool from "../../config/database.js";

const mapRecord = (row) => ({
  id: row.id,
  schedule_id: row.schedule_id,
  student_id: row.student_id,
  notes: row.notes,
  schedule_date: row.schedule_date,
  start_time: row.start_time,
  end_time: row.end_time,
  class_id: row.class_id,
  class_name: row.class_name,
});

const recordSelect = `
  SELECT lr.id, lr.schedule_id, lr.student_id, lr.notes,
    sch.schedule_date, sch.start_time, sch.end_time,
    c.id AS class_id, c.name AS class_name
  FROM learning_records lr
  JOIN schedules sch ON sch.id = lr.schedule_id
  JOIN classes c ON c.id = sch.class_id
`;

export const findAllLearningRecords = async ({ schedule_id, student_id, from, to }) => {
  const values = [];
  const filters = [];
  if (schedule_id !== undefined) {
    values.push(schedule_id);
    filters.push(`lr.schedule_id = $${values.length}`);
  }
  if (student_id !== undefined) {
    values.push(student_id);
    filters.push(`lr.student_id = $${values.length}`);
  }
  if (from !== undefined) {
    values.push(from);
    filters.push(`sch.schedule_date >= $${values.length}`);
  }
  if (to !== undefined) {
    values.push(to);
    filters.push(`sch.schedule_date <= $${values.length}`);
  }
  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `${recordSelect} ${whereClause}
     ORDER BY sch.schedule_date DESC, sch.start_time DESC, lr.id DESC;`,
    values,
  );
  return rows.map(mapRecord);
};

export const findLearningRecordById = async (id) => {
  const { rows } = await pool.query(
    `${recordSelect} WHERE lr.id = $1;`,
    [id],
  );
  return rows[0] ? mapRecord(rows[0]) : null;
};

export const createLearningRecord = async ({ schedule_id, student_id, notes }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const scheduleResult = await client.query(
      "SELECT class_id FROM schedules WHERE id = $1;",
      [schedule_id],
    );
    if (scheduleResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return { scheduleNotFound: true };
    }

    const studentResult = await client.query(
      "SELECT id FROM students WHERE id = $1;",
      [student_id],
    );
    if (studentResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return { studentNotFound: true };
    }

    const membershipResult = await client.query(
      `SELECT id FROM class_students
       WHERE class_id = $1 AND student_id = $2;`,
      [scheduleResult.rows[0].class_id, student_id],
    );
    if (membershipResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return { notMember: true };
    }

    const { rows } = await client.query(
      `INSERT INTO learning_records (schedule_id, student_id, notes)
       VALUES ($1, $2, $3)
       RETURNING id;`,
      [schedule_id, student_id, notes],
    );
    const recordResult = await client.query(
      `${recordSelect} WHERE lr.id = $1;`,
      [rows[0].id],
    );
    await client.query("COMMIT");
    return mapRecord(recordResult.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateLearningRecordById = async (id, notes) => {
  const { rows } = await pool.query(
    `UPDATE learning_records SET notes = $1
     WHERE id = $2 RETURNING id;`,
    [notes, id],
  );
  if (rows.length === 0) return null;
  return findLearningRecordById(id);
};
