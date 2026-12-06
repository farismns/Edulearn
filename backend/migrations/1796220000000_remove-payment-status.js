export const up = (pgm) => {
  pgm.dropConstraint("payments", "payments_status_check", { ifExists: true });
  pgm.dropColumn("payments", "status", { ifExists: true });
};

export const down = (pgm) => {
  pgm.addColumn("payments", {
    status: { type: "varchar(20)", notNull: true, default: "active" },
  });
  pgm.addConstraint("payments", "payments_status_check", {
    check: "status IN ('active', 'cancelled')",
  });
};
