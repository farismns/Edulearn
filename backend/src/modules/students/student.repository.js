import pool from "../../config/database.js";

const mapStudent = (student) => student;

export const createStudent = async ({ full_name, education_level }) => {
  const query = `
    INSERT INTO students (full_name, education_level)
    VALUES ($1, $2)
    RETURNING id, full_name, education_level, status;
  `;

  const values = [full_name, education_level];
  const { rows } = await pool.query(query, values);

  return mapStudent(rows[0]);
};

// Find students with optional filters and pagination.
export const findAllStudents = async ({ search, status, limit, offset }) => {
  const values = [];
  const filters = [];

  if (status !== "all") {
    values.push(status);
    filters.push(`status = $${values.length}`);
  }

  if (search) {
    values.push(`%${search}%`);
    filters.push(`full_name ILIKE $${values.length}`);
  }

  const whereClause =
    filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";
  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM students
    ${whereClause};
  `;
  const listValues = [...values, limit, offset];
  const query = `
    SELECT
      id,
      full_name,
      education_level,
      status
    FROM students
    ${whereClause}
    ORDER BY id ASC
    LIMIT $${listValues.length - 1}
    OFFSET $${listValues.length};
  `;

  const [{ rows: students }, { rows: countRows }] = await Promise.all([
    pool.query(query, listValues),
    pool.query(countQuery, values),
  ]);

  return {
    students: students.map(mapStudent),
    total: countRows[0].total,
  };
};

export const findStudentById = async (id) => {
  const query = `
    SELECT
      id,
      full_name,
      education_level,
      status
    FROM students
    WHERE id = $1;
  `;

  const { rows } = await pool.query(query, [id]);
  return rows[0] ? mapStudent(rows[0]) : null;
};

export const updateStudentById = async (id, studentData) => {
  const allowedFields = new Set(["full_name", "education_level", "status"]);

  const fields = Object.keys(studentData).filter((field) =>
    allowedFields.has(field),
  );

  if (fields.length === 0) {
    return null;
  }

  const setClause = fields
    .map((field, index) => `${field} = $${index + 1}`)
    .join(", ");

  const values = fields.map((field) => studentData[field]);
  values.push(id);

  const query = `
    UPDATE students
    SET ${setClause}
    WHERE id = $${values.length}
    RETURNING id, full_name, education_level, status;
  `;

  const { rows } = await pool.query(query, values);
  return rows[0] ? mapStudent(rows[0]) : null;
};

export const deleteStudentById = async (id) => {
  const query = `
    DELETE FROM students
    WHERE id = $1
    RETURNING id, full_name, education_level, status;
  `;

  const { rows } = await pool.query(query, [id]);
  return rows[0] ? mapStudent(rows[0]) : null;
};
