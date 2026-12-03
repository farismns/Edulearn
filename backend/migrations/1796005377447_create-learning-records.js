export const up = (pgm) => {
  pgm.createTable("learning_records", {
    id: {
      type: "bigint",
      primaryKey: true,
      generated: "always",
      identity: true,
    },
    schedule_id: {
      type: "bigint",
      notNull: true,
      references: "schedules",
      onDelete: "restrict",
      onUpdate: "cascade",
    },
    student_id: {
      type: "bigint",
      notNull: true,
      references: "students",
      onDelete: "restrict",
      onUpdate: "cascade",
    },
    notes: {
      type: "text",
      notNull: true,
    },
  });

  pgm.addConstraint(
    "learning_records",
    "uq_learning_records_schedule_student",
    {
      unique: ["schedule_id", "student_id"],
    },
  );

  pgm.createIndex("learning_records", "student_id", {
    name: "idx_learning_records_student_id",
  });
};

export const down = (pgm) => {
  pgm.dropTable("learning_records");
};
