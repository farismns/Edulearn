export const up = (pgm) => {
  pgm.createTable("students", {
    id: {
      type: "bigint",
      primaryKey: true,
      generated: "always",
      identity: true,
    },
    full_name: {
      type: "varchar(150)",
      notNull: true,
    },
    education_level: {
      type: "varchar(30)",
      notNull: true,
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "active",
    },
  });

  pgm.addConstraint("students", "students_status_check", {
    check: "status IN ('active', 'inactive')",
  });
};

export const down = (pgm) => {
  pgm.dropTable("students");
};
