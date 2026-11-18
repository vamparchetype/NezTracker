-- AlterEnum
BEGIN;
CREATE TYPE "TaskSource_new" AS ENUM ('manual', 'admin');
ALTER TABLE "tasks" ALTER COLUMN "source" DROP DEFAULT;
ALTER TABLE "tasks" ALTER COLUMN "source" TYPE "TaskSource_new" USING ("source"::text::"TaskSource_new");
ALTER TYPE "TaskSource" RENAME TO "TaskSource_old";
ALTER TYPE "TaskSource_new" RENAME TO "TaskSource";
DROP TYPE "TaskSource_old";
ALTER TABLE "tasks" ALTER COLUMN "source" SET DEFAULT 'manual';
COMMIT;

-- DropForeignKey
ALTER TABLE "elena_accounts" DROP CONSTRAINT "elena_accounts_user_id_fkey";

-- DropIndex
DROP INDEX "courses_elena_id_key";

-- DropIndex
DROP INDEX "tasks_user_id_external_id_key";

-- AlterTable
ALTER TABLE "courses" DROP COLUMN "elena_id";

-- AlterTable
ALTER TABLE "tasks" DROP COLUMN "external_id",
DROP COLUMN "external_url";

-- DropTable
DROP TABLE "elena_accounts";

