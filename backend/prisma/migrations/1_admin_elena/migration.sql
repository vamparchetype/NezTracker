-- CreateEnum
CREATE TYPE "TaskSource" AS ENUM ('manual', 'admin', 'elena');

-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "elena_id" INTEGER,
ALTER COLUMN "course_name" SET DATA TYPE VARCHAR(150),
ALTER COLUMN "day_of_week" DROP NOT NULL;

-- AlterTable
ALTER TABLE "tasks" ADD COLUMN     "admin_task_id" UUID,
ADD COLUMN     "external_id" VARCHAR(64),
ADD COLUMN     "external_url" VARCHAR(500),
ADD COLUMN     "source" "TaskSource" NOT NULL DEFAULT 'manual';

-- CreateTable
CREATE TABLE "admin_tasks" (
    "id" UUID NOT NULL,
    "course_id" INTEGER NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "task_type" "TaskType" NOT NULL DEFAULT 'individu',
    "priority" "Priority" NOT NULL DEFAULT 'sedang',
    "due_date" TIMESTAMPTZ(6) NOT NULL,
    "created_by_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "admin_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "elena_accounts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "username" VARCHAR(100) NOT NULL,
    "password_enc" TEXT NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'ok',
    "last_error" VARCHAR(255),
    "last_sync_at" TIMESTAMPTZ(6),
    "last_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "elena_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "admin_tasks_due_date_idx" ON "admin_tasks"("due_date");

-- CreateIndex
CREATE UNIQUE INDEX "elena_accounts_user_id_key" ON "elena_accounts"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "courses_elena_id_key" ON "courses"("elena_id");

-- CreateIndex
CREATE UNIQUE INDEX "tasks_user_id_external_id_key" ON "tasks"("user_id", "external_id");

-- CreateIndex
CREATE UNIQUE INDEX "tasks_user_id_admin_task_id_key" ON "tasks"("user_id", "admin_task_id");

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_admin_task_id_fkey" FOREIGN KEY ("admin_task_id") REFERENCES "admin_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_tasks" ADD CONSTRAINT "admin_tasks_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_tasks" ADD CONSTRAINT "admin_tasks_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "elena_accounts" ADD CONSTRAINT "elena_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- RLS deny-all untuk tabel baru (akses hanya lewat backend)
ALTER TABLE "admin_tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "elena_accounts" ENABLE ROW LEVEL SECURITY;
