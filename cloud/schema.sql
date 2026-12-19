CREATE TABLE `allowances` (
	`k` text PRIMARY KEY NOT NULL,
	`until` integer NOT NULL,
	`count` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`peer` text NOT NULL,
	`request` text NOT NULL,
	`role` text NOT NULL,
	`ts` integer NOT NULL,
	`body` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `once_message` ON `messages` (`peer`,`request`);--> statement-breakpoint
CREATE INDEX `thread` ON `messages` (`peer`,`id`);--> statement-breakpoint
CREATE INDEX `recent` ON `messages` (`ts`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`peer` text NOT NULL,
	`request` text NOT NULL,
	`created` integer NOT NULL,
	`doc` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `once_order` ON `orders` (`peer`,`request`);--> statement-breakpoint
CREATE INDEX `mine` ON `orders` (`peer`,`created`);--> statement-breakpoint
CREATE TABLE `shop` (
	`id` integer PRIMARY KEY NOT NULL,
	`rev` integer NOT NULL,
	`doc` text NOT NULL
);
