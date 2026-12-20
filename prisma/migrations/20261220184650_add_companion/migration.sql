-- CreateEnum
CREATE TYPE "Companion" AS ENUM ('PANCAKE', 'PEACH');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "companion" "Companion";
