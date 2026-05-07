CREATE TABLE IF NOT EXISTS `users` (
  `id` text PRIMARY KEY NOT NULL,
  `email` text NOT NULL,
  `password_hash` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `users_email_unique` ON `users` (`email`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `generations` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `mode` text NOT NULL,
  `provider` text NOT NULL,
  `inputs_json` text NOT NULL,
  `output` text NOT NULL,
  `tags_json` text NOT NULL DEFAULT '[]',
  `notes` text NOT NULL DEFAULT '',
  `status` text NOT NULL DEFAULT 'draft',
  `next_followup_at` integer,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `deleted_at` integer,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `generations_user_idx` ON `generations` (`user_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `generations_status_idx` ON `generations` (`status`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `generations_followup_idx` ON `generations` (`next_followup_at`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `generations_created_idx` ON `generations` (`created_at`);
