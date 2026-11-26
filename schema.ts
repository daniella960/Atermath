import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";

// One row per account: the whole Aftermath state (expenses, settings, budgets) for that user.
export const userData = pgTable("user_data", {
  userId: text("user_id").primaryKey(),
  email: text("email"),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
