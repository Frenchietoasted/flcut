import { pgTable, text, timestamp, integer, varchar, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const links = pgTable('links', {
  //table of all the links
  id: varchar('id', { length: 50 }).primaryKey(),
  originalUrl: text('original_url').notNull(),
  
  userId:varchar('user_id', { length: 70 }).notNull(),
  //custom alias, enforced unique 
  customAlias: varchar('custom_alias', { length: 100 }).unique(),
  
  // Concurrency and caps
  maxClicks: integer('max_clicks'),
  currentClicks: integer('current_clicks').default(0).notNull(),
  
  // Scheduling
  activatesAt: timestamp('activates_at', { withTimezone: true }),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
