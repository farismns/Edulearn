export const up = (pgm) => {
  pgm.createTable("subjects", {
    id: {
      type: "bigint",
      primaryKey: true,
      generated: "always",
      identity: true,
    },
    name: {
      type: "varchar(100)",
      notNull: true,
    },
  });
};

export const down = (pgm) => {
  pgm.dropTable("subjects");
};
