CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`day_end_time` text DEFAULT '23:59' NOT NULL,
	`default_reminder_offset` integer DEFAULT 15 NOT NULL,
	`evening_summary_time` text,
	`theme` text DEFAULT 'light' NOT NULL,
	`last_rollover_day` text
);
