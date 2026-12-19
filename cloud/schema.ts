import { sqliteTable, text, integer, uniqueIndex, index } from "drizzle-orm/sqlite-core";
export const shop = sqliteTable("shop",{
 id:integer("id").primaryKey(),rev:integer("rev").notNull(),doc:text("doc").notNull()
});
export const orders = sqliteTable("orders",{
 id:text("id").primaryKey(), peer:text("peer").notNull(), request:text("request").notNull(),
 created:integer("created").notNull(), doc:text("doc").notNull()
}, t=>[uniqueIndex("once_order").on(t.peer,t.request),index("mine").on(t.peer,t.created)]);
export const messages = sqliteTable("messages",{
 id:integer("id").primaryKey({autoIncrement:true}), peer:text("peer").notNull(), request:text("request").notNull(),
 role:text("role").notNull(), ts:integer("ts").notNull(),body:text("body").notNull()
}, t=>[uniqueIndex("once_message").on(t.peer,t.request),index("thread").on(t.peer,t.id),index("recent").on(t.ts)]);
export const allowances = sqliteTable("allowances",{
 k:text("k").primaryKey(),until:integer("until").notNull(),count:integer("count").notNull()
});
