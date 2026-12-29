-- Exact-match collation for identifiers used in uniqueness / deduplication (PRD §6.3 #11).
-- Prisma's default MySQL table collation (utf8mb4_unicode_ci) is accent/case-insensitive.
-- Supporting indexes keep foreign-key constraints valid while unique indexes are rebuilt.

ALTER TABLE `orders` ADD INDEX `orders_user_id_idx`(`user_id`);
ALTER TABLE `payment_intents` ADD INDEX `payment_intents_user_id_idx`(`user_id`);
ALTER TABLE `provider_events` ADD INDEX `provider_events_provider_id_idx`(`provider_id`);
ALTER TABLE `provider_events` ADD INDEX `provider_events_order_id_idx`(`order_id`);

ALTER TABLE `users` DROP INDEX `users_email_normalized_key`;
ALTER TABLE `users` MODIFY COLUMN `email_normalized` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `users` ADD UNIQUE INDEX `users_email_normalized_key`(`email_normalized`);

ALTER TABLE `orders` DROP INDEX `orders_public_reference_key`;
ALTER TABLE `orders` MODIFY COLUMN `public_reference` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `orders` ADD UNIQUE INDEX `orders_public_reference_key`(`public_reference`);

ALTER TABLE `orders` DROP INDEX `orders_user_id_idempotency_key_key`;
ALTER TABLE `orders` MODIFY COLUMN `idempotency_key` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `orders` ADD UNIQUE INDEX `orders_user_id_idempotency_key_key`(`user_id`, `idempotency_key`);

ALTER TABLE `payment_events` DROP INDEX `payment_events_provider_provider_event_id_key`;
ALTER TABLE `payment_events` MODIFY COLUMN `provider_event_id` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `payment_events` ADD UNIQUE INDEX `payment_events_provider_provider_event_id_key`(`provider`, `provider_event_id`);

ALTER TABLE `provider_events` DROP INDEX `provider_events_provider_id_external_event_id_key`;
ALTER TABLE `provider_events` MODIFY COLUMN `external_event_id` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `provider_events` ADD UNIQUE INDEX `provider_events_provider_id_external_event_id_key`(`provider_id`, `external_event_id`);

ALTER TABLE `ledger_transactions` DROP INDEX `ledger_transactions_reference_key`;
ALTER TABLE `ledger_transactions` MODIFY COLUMN `reference` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `ledger_transactions` ADD UNIQUE INDEX `ledger_transactions_reference_key`(`reference`);

ALTER TABLE `ledger_transactions` DROP INDEX `ledger_transactions_type_idempotency_key_key`;
ALTER TABLE `ledger_transactions` MODIFY COLUMN `idempotency_key` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `ledger_transactions` ADD UNIQUE INDEX `ledger_transactions_type_idempotency_key_key`(`type`, `idempotency_key`);

ALTER TABLE `payment_intents` DROP INDEX `payment_intents_user_id_idempotency_key_key`;
ALTER TABLE `payment_intents` MODIFY COLUMN `idempotency_key` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `payment_intents` ADD UNIQUE INDEX `payment_intents_user_id_idempotency_key_key`(`user_id`, `idempotency_key`);

ALTER TABLE `idempotency_records` DROP INDEX `idempotency_records_scope_key_key`;
ALTER TABLE `idempotency_records` MODIFY COLUMN `key` VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL;
ALTER TABLE `idempotency_records` ADD UNIQUE INDEX `idempotency_records_scope_key_key`(`scope`, `key`);

-- Positive/non-negative amount constraints (PRD §6.3 #9).
ALTER TABLE `ledger_entries` ADD CONSTRAINT `ledger_entries_amount_positive_chk` CHECK (`amount_minor` > 0);
ALTER TABLE `wallet_reservations` ADD CONSTRAINT `wallet_reservations_amount_positive_chk` CHECK (`amount_minor` > 0);
ALTER TABLE `payment_intents` ADD CONSTRAINT `payment_intents_amount_positive_chk` CHECK (`amount_minor` > 0);
ALTER TABLE `pricing_rules` ADD CONSTRAINT `pricing_rules_amounts_non_negative_chk` CHECK (`cost_minor` >= 0 AND `price_minor` >= 0 AND `fee_minor` >= 0);
ALTER TABLE `refunds` ADD CONSTRAINT `refunds_amount_positive_chk` CHECK (`amount_minor` > 0);
