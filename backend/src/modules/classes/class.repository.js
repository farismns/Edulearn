import pool from "../../config/database.js";

const mapClass = (row) => ({
  id: row.id,
  name: row.name,
  subject_id: row.subject_id,
  students: row.students ?? [],
});

const classSelect = `
  SELECT c.id, c.name, c.subject_id,
    COALESCE(json_agg(json_build_object(
      'id', s.id::text, 'full_name', s.full_name,
      'enrolled_at', cs.enrolled_at, 'status', cs.status
    ) ORDER BY s.id) FILTER (WHERE s.id IS NOT NULL), '[]'::json) AS students
  FROM classes c
  LEFT JOIN class_students cs ON cs.class_id = c.id
  LEFT JOIN students s ON s.id = cs.student_id
`;

const findClassById = async (id, client = pool) => {
  const { rows } = await client.query(
    `${classSelect} WHERE c.id = $1 GROUP BY c.id;`,
    [id],
  );
  return rows[0] ? mapClass(rows[0]) : null;
};

export const findAllClasses = async ({ search }) => {
  const values = [];
  const filters = [];
  if (search) {
    values.push(`%${search}%`);
    filters.push(`c.name ILIKE $${values.length}`);
  }
  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `${classSelect} ${whereClause} GROUP BY c.id ORDER BY c.id ASC;`,
    values,
  );
  return rows.map(mapClass);
};

export const findClassByIdPublic = async (id) => findClassById(id);

export const createClass = async ({ name, subject_id }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const subjectResult = await client.query(
      "SELECT id FROM subjects WHERE id = $1;",
      [subject_id],
    );
    if (subjectResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return { invalidSubject: true };
    }
    const classResult = await client.query(
      `INSERT INTO classes (name, subject_id) VALUES ($1, $2) RETURNING id;`,
      [name, subject_id],
    );
    const createdClass = await findClassById(classResult.rows[0].id, client);
    await client.query("COMMIT");
    return createdClass;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateClassById = async (id, classData) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await findClassById(id, client);
    if (!existing) {
      await client.query("ROLLBACK");
      return null;
    }
    if (classData.subject_id !== undefined) {
      const subjectResult = await client.query(
        "SELECT id FROM subjects WHERE id = $1;",
        [classData.subject_id],
      );
      if (subjectResult.rowCount === 0) {
        await client.query("ROLLBACK");
        return { invalidSubject: true };
      }
    }
    const fields = [];
    const values = [];
    for (const field of ["name", "subject_id"]) {
      if (classData[field] !== undefined) {
        values.push(classData[field]);
        fields.push(`${field} = $${values.length}`);
      }
    }
    values.push(id);
    const result = await client.query(
      `UPDATE classes SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING id;`,
      values,
    );
    const updatedClass = result.rows[0]
      ? await findClassById(id, client)
      : null;
    await client.query("COMMIT");
    return updatedClass;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const deleteClassById = async (id) => {
  const { rows } = await pool.query(
    `DELETE FROM classes WHERE id = $1 RETURNING id, name, subject_id;`,
    [id],
  );
  return rows[0] ? mapClass(rows[0]) : null;
};
