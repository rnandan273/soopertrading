ALTER TABLE `user` ADD `role` text NOT NULL;--> statement-breakpoint
ALTER TABLE `user` ADD `is_approved` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `user` ADD `approved_at` integer;