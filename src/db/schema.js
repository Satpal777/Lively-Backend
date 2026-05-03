import { pgTable, serial, text, doublePrecision, timestamp } from 'drizzle-orm/pg-core';

export const locationLogs = pgTable('location_logs', {
    id: serial('id').primaryKey(),
    socketId: text('socket_id').notNull(),
    username: text('username').notNull(),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});
