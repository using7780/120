import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const cvs = pgTable("cvs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  professionalTitle: text("professional_title"),
  address: text("address"),
  summary: text("summary"),
  skills: text("skills").array().default([]),
  workExperience: jsonb("work_experience").default([]),
  education: jsonb("education").default([]),
  fileName: text("file_name"),
  fileType: text("file_type"),
  processingStatus: text("processing_status").notNull().default("processed"), // processed, processing, failed
  uploadedAt: text("uploaded_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCvSchema = createInsertSchema(cvs).omit({
  id: true,
  uploadedAt: true,
}).extend({
  skills: z.array(z.string()).optional(),
  workExperience: z.array(z.object({
    jobTitle: z.string(),
    company: z.string(),
    startDate: z.string(),
    endDate: z.string().optional(),
    current: z.boolean().optional(),
    description: z.string(),
  })).optional(),
  education: z.array(z.object({
    degree: z.string(),
    fieldOfStudy: z.string(),
    institution: z.string(),
    graduationYear: z.number().optional(),
  })).optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCV = z.infer<typeof insertCvSchema>;
export type CV = typeof cvs.$inferSelect;
