import pool from "../../../config/database.js";

const mapClassStudent = (row) => ({
  id: row.id,
  class_id: row.class_id,
  student_id: row.student_id,
  enrolled_at: row.enrolled_at,
  status: row.status,
  student_full_name: row.student_full_name,
});

export const findClassStudents = async (classId, status) => {
  const values = [classId];
  const statusFilter = status === undefined ? "" : " AND cs.status = $2";
  if (status !== undefined) values.push(status);
  const { rows } = await pool.query(
    `SELECT cs.id, cs.class_id, cs.student_id, cs.enrolled_at, cs.status,
       s.full_name AS student_full_name
     FROM class_students cs
     JOIN students s ON s.id = cs.student_id
     WHERE cs.class_id = $1${statusFilter}
     ORDER BY cs.id ASC;`,
    values,
  );
  return rows.map(mapClassStudent);
};

export const classExists = async (classId) => {
  const { rowCount } = await pool.query(
    "SELECT id FROM classes WHERE id = $1;",
    [classId],
  );
  return rowCount > 0;
};

export const addClassStudents = async (classId, studentIds) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const classResult = await client.query(
      "SELECT id FROM classes WHERE id = $1;",
      [classId],
    );
    if (classResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return { classNotFound: true };
    }

    const studentResult = await client.query(
      "SELECT id FROM students WHERE id = ANY($1::bigint[]);",
      [studentIds],
    );
    if (studentResult.rowCount !== studentIds.length) {
      await client.query("ROLLBACK");
      return { studentNotFound: true };
    }

    await client.query(
      `INSERT INTO class_students (class_id, student_id)
       SELECT $1, unnest($2::bigint[]);`,
      [classId, studentIds],
    );
    const { rows } = await client.query(
      `SELECT cs.id, cs.class_id, cs.student_id, cs.enrolled_at, cs.status,
         s.full_name AS student_full_name
       FROM class_students cs
       JOIN students s ON s.id = cs.student_id
       WHERE cs.class_id = $1 ORDER BY cs.id ASC;`,
      [classId],
    );
    await client.query("COMMIT");
    return rows.map(mapClassStudent);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateClassStudentStatus = async (classId, studentId, status) => {
  const { rows } = await pool.query(
    `UPDATE class_students cs
     SET status = $1
     WHERE cs.class_id = $2 AND cs.student_id = $3
     RETURNING cs.id, cs.class_id, cs.student_id, cs.enrolled_at, cs.status;`,
    [status, classId, studentId],
  );

  if (!rows[0]) return null;

  const { rows: studentRows } = await pool.query(
    "SELECT full_name FROM students WHERE id = $1;",
    [studentId],
  );

  return mapClassStudent({
    ...rows[0],
    student_full_name: studentRows[0]?.full_name,
  });
};

export const removeClassStudent = async (classId, studentId) => {
  const { rows } = await pool.query(
    `UPDATE class_students cs
     SET status = 'inactive'
     WHERE cs.class_id = $1 
     AND cs.student_id = $2
     AND cs.status = 'active'
     RETURNING cs.id, cs.class_id, cs.student_id, cs.enrolled_at, cs.status;`,
    [classId, studentId],
  );

  if (!rows[0]) return null;

  const { rows: studentRows } = await pool.query(
    "SELECT full_name FROM students WHERE id = $1;",
    [studentId],
  );

  return mapClassStudent({
    ...rows[0],
    student_full_name: studentRows[0]?.full_name,
  });
};
