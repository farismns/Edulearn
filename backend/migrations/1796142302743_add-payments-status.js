export const up = (pgm) => {
  pgm.addColumn("payments", {
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "active",
    },
  });

  pgm.addConstraint("payments", "payments_status_check", {
    check: "status IN ('active', 'cancelled')",
  });
};

export const down = (pgm) => {
  pgm.sql(`
    ALTER TABLE payments
    DROP CONSTRAINT IF EXISTS payments_status_check;

    ALTER TABLE payments
    DROP COLUMN IF EXISTS status;
  `);
};
