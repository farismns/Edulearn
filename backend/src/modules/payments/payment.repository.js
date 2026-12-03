import pool from "../../config/database.js";

const mapPayment = (row) => ({
  id: row.id,
  class_student_id: row.class_student_id,
  payment_date: row.payment_date,
  status: row.status,
  class_id: row.class_id,
  class_name: row.class_name,
  student_id: row.student_id,
  student_full_name: row.student_full_name,
});

const paymentSelect = `
  SELECT p.id, p.class_student_id, p.payment_date, p.status,
    cs.class_id, c.name AS class_name,
    cs.student_id, s.full_name AS student_full_name
  FROM payments p
  JOIN class_students cs ON cs.id = p.class_student_id
  JOIN classes c ON c.id = cs.class_id
  JOIN students s ON s.id = cs.student_id
`;

export const findAllPayments = async ({ class_student_id, from, to }) => {
  const values = [];
  const filters = [];
  if (class_student_id !== undefined) {
    values.push(class_student_id);
    filters.push(`p.class_student_id = $${values.length}`);
  }
  if (from !== undefined) {
    values.push(from);
    filters.push(`p.payment_date >= $${values.length}`);
  }
  if (to !== undefined) {
    values.push(to);
    filters.push(`p.payment_date <= $${values.length}`);
  }
  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `${paymentSelect} ${whereClause}
     ORDER BY p.payment_date DESC, p.id DESC;`,
    values,
  );
  return rows.map(mapPayment);
};

export const findPaymentById = async (id) => {
  const { rows } = await pool.query(`${paymentSelect} WHERE p.id = $1;`, [id]);
  return rows[0] ? mapPayment(rows[0]) : null;
};

export const createPayment = async ({ class_student_id, payment_date }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const membershipResult = await client.query(
      "SELECT id FROM class_students WHERE id = $1;",
      [class_student_id],
    );
    if (membershipResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return { membershipNotFound: true };
    }

    const { rows } = await client.query(
      `INSERT INTO payments (class_student_id, payment_date)
       VALUES ($1, $2) RETURNING id;`,
      [class_student_id, payment_date],
    );
    const paymentResult = await client.query(
      `${paymentSelect} WHERE p.id = $1;`,
      [rows[0].id],
    );
    await client.query("COMMIT");
    return mapPayment(paymentResult.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updatePaymentById = async (id, payment_date) => {
  const { rows } = await pool.query(
    `UPDATE payments SET payment_date = $1
     WHERE id = $2 RETURNING id;`,
    [payment_date, id],
  );
  if (rows.length === 0) return null;
  return findPaymentById(id);
};

export const cancelPaymentById = async (id) => {
  const { rows } = await pool.query(
    `UPDATE payments
     SET status = 'cancelled'
     WHERE id = $1
     RETURNING id;`,
    [id],
  );

  if (rows.length === 0) return null;

  return findPaymentById(id);
};
