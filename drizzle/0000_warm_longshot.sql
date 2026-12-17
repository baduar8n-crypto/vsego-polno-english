CREATE TABLE `admins` (
	`id` text PRIMARY KEY NOT NULL
);
--> statement-breakpoint
CREATE TABLE `attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`lesson` text NOT NULL,
	`answers` text DEFAULT '[]' NOT NULL,
	`started` integer NOT NULL,
	`finished` integer
);
--> statement-breakpoint
CREATE TABLE `progress` (
	`owner` text NOT NULL,
	`lesson` text NOT NULL,
	`best` integer NOT NULL,
	PRIMARY KEY(`owner`, `lesson`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`token` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`salt` text NOT NULL,
	`password_hash` text NOT NULL,
	`goal` integer DEFAULT 1 NOT NULL,
	`full_access` integer DEFAULT 0 NOT NULL,
	`access_expires` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);
