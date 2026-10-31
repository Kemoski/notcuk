CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`note` text,
	`day` text NOT NULL,
	`time` text,
	`reminder_offset_min` integer,
	`status` text DEFAULT 'pending' NOT NULL,
	`sort_order` integer NOT NULL,
	`color` text DEFAULT 'yellow' NOT NULL,
	`sticker` text,
	`template_id` text,
	`carried_from_id` text,
	`notification_id` integer,
	`created_at` integer NOT NULL,
	`completed_at` integer
);
--> statement-breakpoint
CREATE INDEX `tasks_day_idx` ON `tasks` (`day`);