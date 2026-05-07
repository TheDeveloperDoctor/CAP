import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { users } from './users';

export const generations = sqliteTable(
  'generations',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    mode: text('mode').notNull(),
    provider: text('provider').notNull(),
    inputsJson: text('inputs_json').notNull(),
    output: text('output').notNull(),
    tagsJson: text('tags_json').notNull().default('[]'),
    notes: text('notes').notNull().default(''),
    status: text('status').notNull().default('draft'),
    nextFollowupAt: integer('next_followup_at', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
    deletedAt: integer('deleted_at', { mode: 'timestamp' }),
  },
  (t) => ({
    userIdx: index('generations_user_idx').on(t.userId),
    statusIdx: index('generations_status_idx').on(t.status),
    followupIdx: index('generations_followup_idx').on(t.nextFollowupAt),
    createdIdx: index('generations_created_idx').on(t.createdAt),
  }),
);

export type GenerationRow = typeof generations.$inferSelect;
export type NewGenerationRow = typeof generations.$inferInsert;
