import pool from "../../config/database.js";

const mapStudent = (row) => ({
  id: row.id,
  full_name: row.full_name,
  education_level: row.education_level,
});

const mapRecord = (row) => ({
  id: row.id,
  schedule_id: row.schedule_id,
  schedule_date: row.schedule_date,
  start_time: row.start_time,
  end_time: row.end_time,
  class_id: row.class_id,
  class_name: row.class_name,
  subject_id: row.subject_id,
  subject_name: row.subject_name,
  notes: row.notes,
});

export const findLearningReport = async (studentId, from, to) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const studentResult = await client.query(
      `SELECT id, full_name, education_level
       FROM students WHERE id = $1;`,
      [studentId],
    );
    if (studentResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const recordsResult = await client.query(
      `SELECT lr.id, lr.schedule_id, sch.schedule_date, sch.start_time, sch.end_time,
         c.id AS class_id, c.name AS class_name,
         sub.id AS subject_id, sub.name AS subject_name,
         lr.notes
       FROM learning_records lr
       JOIN schedules sch ON sch.id = lr.schedule_id
       JOIN classes c ON c.id = sch.class_id
       JOIN subjects sub ON sub.id = c.subject_id
       WHERE lr.student_id = $1
         AND sch.schedule_date >= $2
         AND sch.schedule_date <= $3
       ORDER BY sch.schedule_date ASC, sch.start_time ASC, lr.id ASC;`,
      [studentId, from, to],
    );

    await client.query("COMMIT");
    return {
      student: mapStudent(studentResult.rows[0]),
      records: recordsResult.rows.map(mapRecord),
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
