import pool from "../../config/database.js";

const mapSchedule = (row) => ({
  id: row.id,
  class_id: row.class_id,
  schedule_date: row.schedule_date,
  start_time: row.start_time,
  end_time: row.end_time,
  status: row.status,
});

export const findAllSchedules = async ({ class_id, status, from, to }) => {
  const values = [];
  const filters = [];

  if (class_id !== undefined) {
    values.push(class_id);
    filters.push(`class_id = $${values.length}`);
  }
  if (status !== undefined) {
    values.push(status);
    filters.push(`status = $${values.length}`);
  }
  if (from !== undefined) {
    values.push(from);
    filters.push(`schedule_date >= $${values.length}`);
  }
  if (to !== undefined) {
    values.push(to);
    filters.push(`schedule_date <= $${values.length}`);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `SELECT id, class_id, schedule_date, start_time, end_time, status
     FROM schedules
     ${whereClause}
     ORDER BY schedule_date ASC, start_time ASC, id ASC;`,
    values,
  );

  return rows.map(mapSchedule);
};

export const findScheduleById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, class_id, schedule_date, start_time, end_time, status
     FROM schedules WHERE id = $1;`,
    [id],
  );
  return rows[0] ? mapSchedule(rows[0]) : null;
};

export const createSchedule = async ({ class_id, schedule_date, start_time, end_time, status }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const classResult = await client.query("SELECT id FROM classes WHERE id = $1;", [class_id]);
    if (classResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return { classNotFound: true };
    }

    const { rows } = await client.query(
      `INSERT INTO schedules (class_id, schedule_date, start_time, end_time, status)
       VALUES ($1, $2, $3, $4, COALESCE($5, 'scheduled'))
       RETURNING id, class_id, schedule_date, start_time, end_time, status;`,
      [class_id, schedule_date, start_time, end_time, status ?? null],
    );
    const schedule = mapSchedule(rows[0]);
    await client.query("COMMIT");
    return schedule;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateScheduleById = async (id, scheduleData) => {
  const fields = [];
  const values = [];
  for (const field of ["class_id", "schedule_date", "start_time", "end_time", "status"]) {
    if (scheduleData[field] !== undefined) {
      values.push(scheduleData[field]);
      fields.push(`${field} = $${values.length}`);
    }
  }
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE schedules SET ${fields.join(", ")}
     WHERE id = $${values.length}
     RETURNING id, class_id, schedule_date, start_time, end_time, status;`,
    values,
  );
  return rows[0] ? mapSchedule(rows[0]) : null;
};

export const deleteScheduleById = async (id) => {
  const { rows } = await pool.query(
    `DELETE FROM schedules WHERE id = $1
     RETURNING id, class_id, schedule_date, start_time, end_time, status;`,
    [id],
  );
  return rows[0] ? mapSchedule(rows[0]) : null;
};
