export const up = (pgm) => {
  pgm.createTable("schedules", {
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
    schedule_date: {
      type: "date",
      notNull: true,
    },
    start_time: {
      type: "time",
      notNull: true,
    },
    end_time: {
      type: "time",
      notNull: true,
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "scheduled",
    },
  });

  pgm.addConstraint("schedules", "schedules_status_check", {
    check: "status IN ('scheduled', 'completed', 'cancelled')",
  });

  pgm.addConstraint("schedules", "schedules_time_check", {
    check: "end_time > start_time",
  });

  pgm.createIndex("schedules", ["class_id", "schedule_date"], {
    name: "idx_schedules_class_date",
  });
};

export const down = (pgm) => {
  pgm.dropTable("schedules");
};
