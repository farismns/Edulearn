export const up = (pgm) => {
  pgm.createTable("classes", {
    id: {
      type: "bigint",
      primaryKey: true,
      generated: "always",
      identity: true,
    },
    name: {
      type: "varchar(50)",
      notNull: true,
    },
    subject_id: {
      type: "bigint",
      notNull: true,
      references: "subjects",
      onDelete: "restrict",
      onUpdate: "cascade",
    },
  });

  pgm.createIndex("classes", "subject_id", {
    name: "idx_classes_subject_id",
  });
};

export const down = (pgm) => {
  pgm.dropTable("classes");
};
