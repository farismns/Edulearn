import pool from "../../config/database.js";

const mapSubject = (subject) => subject;

export const createSubject = async ({ name }) => {
  const query = `
    INSERT INTO subjects (name)
    VALUES ($1)
    RETURNING id, name;
  `;

  const { rows } = await pool.query(query, [name]);
  return mapSubject(rows[0]);
};

export const findAllSubjects = async () => {
  const query = `
    SELECT id, name
    FROM subjects
    ORDER BY id ASC;
  `;

  const { rows } = await pool.query(query);
  return rows.map(mapSubject);
};

export const findSubjectById = async (id) => {
  const query = `
    SELECT id, name
    FROM subjects
    WHERE id = $1;
  `;

  const { rows } = await pool.query(query, [id]);
  return rows[0] ? mapSubject(rows[0]) : null;
};

export const updateSubjectById = async (id, { name }) => {
  const query = `
    UPDATE subjects
    SET name = $1
    WHERE id = $2
    RETURNING id, name;
  `;

  const { rows } = await pool.query(query, [name, id]);
  return rows[0] ? mapSubject(rows[0]) : null;
};

export const deleteSubjectById = async (id) => {
  const query = `
    DELETE FROM subjects
    WHERE id = $1
    RETURNING id, name;
  `;

  const { rows } = await pool.query(query, [id]);
  return rows[0] ? mapSubject(rows[0]) : null;
};
