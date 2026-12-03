export const up = (pgm) => {
  pgm.createTable("payments", {
    id: {
      type: "bigint",
      primaryKey: true,
      generated: "always",
      identity: true,
    },
    class_student_id: {
      type: "bigint",
      notNull: true,
      references: "class_students",
      onDelete: "restrict",
      onUpdate: "cascade",
    },
    payment_date: {
      type: "date",
      notNull: true,
    },
  });

  pgm.createIndex("payments", ["class_student_id", "payment_date"], {
    name: "idx_payments_class_student_date",
  });
};

export const down = (pgm) => {
  pgm.dropTable("payments");
};
