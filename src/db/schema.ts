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

// export const clicks = pgTable('clicks', {
//   id: text('id').primaryKey(),
//   linkId: varchar('link_id', { length: 50 }).notNull().references(() => links.id),
  
//   // Storing the SHA-256 hash instead of raw IPs
//   visitorHash: text('visitor_hash').notNull(),
  
//   referrer: text('referrer'),
//   deviceType: varchar('device_type', { length: 50 }),
//   country: varchar('country', { length: 50 }),
  
//   // Status lets us track if a click was a redirect, a waitlist redirect, or an expired attempt
//   status: varchar('status', { length: 50 }).notNull().default('redirected'),
  
//   clickedAt: timestamp('clicked_at', { withTimezone: true }).defaultNow().notNull(),
// }, (table) => {
//   return {
//     linkIdx: index('link_idx').on(table.linkId),
//     timeIdx: index('time_idx').on(table.clickedAt),
//   };
// });

// // Define relations for easier querying later
// export const linksRelations = relations(links, ({ many }) => ({
//   clicks: many(clicks),
// }));

// export const clicksRelations = relations(clicks, ({ one }) => ({
//   link: one(links, {
//     fields: [clicks.linkId],
//     references: [links.id],
//   }),
// }));