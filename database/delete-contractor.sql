-- Permanently delete ONE contractor and all of their data.
--
-- The points ledger tables (reward_transactions, reward_balances,
-- redemption_requests, reward_activities) use ON DELETE RESTRICT on purpose,
-- so a plain DELETE on `contractors` fails with error #1451. This script
-- removes those rows first, in dependency order, then deletes the contractor;
-- every other related table is cleaned up by ON DELETE CASCADE.
--
-- WARNING: this erases the contractor's points history and cannot be undone.
-- Take a backup (phpMyAdmin > Export) before running it.
--
-- Usage in phpMyAdmin > SQL: set the id below, paste the whole script, click Go.

SET @contractor_id = 0; -- <-- put the contractor `id` here (e.g. 2)

START TRANSACTION;

-- Break self-references so the ledger rows can be removed in one pass.
UPDATE reward_transactions
   SET reverses_txn_id = NULL
 WHERE contractor_id = @contractor_id
    OR reverses_txn_id IN (
         SELECT id FROM (
           SELECT id FROM reward_transactions WHERE contractor_id = @contractor_id
         ) AS t
       );

DELETE FROM reward_transactions WHERE contractor_id = @contractor_id;
DELETE FROM reward_balances     WHERE contractor_id = @contractor_id;
DELETE FROM redemption_requests WHERE contractor_id = @contractor_id;
DELETE FROM reward_activities   WHERE contractor_id = @contractor_id;
DELETE FROM contractors         WHERE id = @contractor_id;

COMMIT;
