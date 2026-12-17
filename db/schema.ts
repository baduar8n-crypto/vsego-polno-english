import { integer, sqliteTable, text, primaryKey } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(), email: text("email").notNull().unique(),
  name: text("name").notNull(), salt: text("salt").notNull(),
  passwordHash: text("password_hash").notNull(),
  goal: integer("goal").notNull().default(1),
  fullAccess: integer("full_access").notNull().default(0),
  accessExpires: integer("access_expires"),
});
export const sessions = sqliteTable("sessions", {
  token: text("token").primaryKey(), owner: text("owner").notNull(), expires: integer("expires").notNull(),
});
export const progress = sqliteTable("progress", {
  owner: text("owner").notNull(), lesson: text("lesson").notNull(), best: integer("best").notNull(),
}, table => [primaryKey({ columns: [table.owner, table.lesson] })]);
export const attempts = sqliteTable("attempts", {
  id: text("id").primaryKey(), owner: text("owner").notNull(), lesson: text("lesson").notNull(),
  answers: text("answers").notNull().default("[]"), started: integer("started").notNull(), finished: integer("finished"),
});
export const admins = sqliteTable("admins", { id: text("id").primaryKey() });
