CREATE TABLE `recurring_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`note` text,
	`time` text,
	`reminder_offset_min` integer,
	`color` text DEFAULT 'yellow' NOT NULL,
	`sticker` text,
	`rule` text NOT NULL,
	`weekdays` text,
	`start_day` text NOT NULL,
	`end_day` text,
	`is_active` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_template_day_uq` ON `tasks` (`template_id`,`day`);