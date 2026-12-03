import pool from "../../config/database.js";

const mapSchedule = (row) => ({
  id: row.id,
  class_id: row.class_id,
  class_name: row.class_name,
  subject_id: row.subject_id,
  subject_name: row.subject_name,
  schedule_date: row.schedule_date,
  start_time: row.start_time,
  end_time: row.end_time,
  status: row.status,
});

const mapLearningActivity = (row) => ({
  id: row.id,
  schedule_id: row.schedule_id,
  student_id: row.student_id,
  student_full_name: row.student_full_name,
  class_id: row.class_id,
  class_name: row.class_name,
  subject_id: row.subject_id,
  subject_name: row.subject_name,
  schedule_date: row.schedule_date,
  notes: row.notes,
});

export const getDashboardSummary = async () => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;");

    const activeStudentsResult = await client.query(
      "SELECT COUNT(*)::int AS count FROM students WHERE status = 'active';",
    );
    const classesResult = await client.query(
      "SELECT COUNT(*)::int AS count FROM classes;",
    );
    const scheduleSelect = `
      SELECT sch.id, sch.class_id, c.name AS class_name,
        sub.id AS subject_id, sub.name AS subject_name,
        sch.schedule_date, sch.start_time, sch.end_time, sch.status
      FROM schedules sch
      JOIN classes c ON c.id = sch.class_id
      JOIN subjects sub ON sub.id = c.subject_id
    `;
    const todaySchedulesResult = await client.query(
      `${scheduleSelect}
       WHERE sch.schedule_date = CURRENT_DATE
       ORDER BY sch.start_time ASC, sch.id ASC;`,
    );
    const upcomingSchedulesResult = await client.query(
      `${scheduleSelect}
       WHERE sch.schedule_date > CURRENT_DATE
       ORDER BY sch.schedule_date ASC, sch.start_time ASC, sch.id ASC
       LIMIT 10;`,
    );
    const recentLearningResult = await client.query(
      `SELECT lr.id, lr.schedule_id, lr.student_id,
         st.full_name AS student_full_name,
         c.id AS class_id, c.name AS class_name,
         sub.id AS subject_id, sub.name AS subject_name,
         sch.schedule_date, lr.notes
       FROM learning_records lr
       JOIN students st ON st.id = lr.student_id
       JOIN schedules sch ON sch.id = lr.schedule_id
       JOIN classes c ON c.id = sch.class_id
       JOIN subjects sub ON sub.id = c.subject_id
       ORDER BY sch.schedule_date DESC, sch.start_time DESC, lr.id DESC
       LIMIT 10;`,
    );

    await client.query("COMMIT");
    return {
      active_students: activeStudentsResult.rows[0].count,
      classes: classesResult.rows[0].count,
      today_schedules: todaySchedulesResult.rows.map(mapSchedule),
      upcoming_schedules: upcomingSchedulesResult.rows.map(mapSchedule),
      recent_learning_records:
        recentLearningResult.rows.map(mapLearningActivity),
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
