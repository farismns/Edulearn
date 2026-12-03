export const up = (pgm) => {
  pgm.createTable("class_students", {
    id: {
      type: "bigint",
      primaryKey: true,
      generated: "always",
      identity: true,
    },
    class_id: {
      type: "bigint",
      notNull: true,
      references: "classes",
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
    enrolled_at: {
      type: "date",
      notNull: true,
      default: pgm.func("CURRENT_DATE"),
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "active",
    },
  });

  pgm.addConstraint("class_students", "class_students_status_check", {
    check: "status IN ('active', 'inactive')",
  });

  pgm.addConstraint("class_students", "uq_class_students_class_student", {
    unique: ["class_id", "student_id"],
  });

  pgm.createIndex("class_students", "student_id", {
    name: "idx_class_students_student_id",
  });
};

export const down = (pgm) => {
  pgm.dropTable("class_students");
};
