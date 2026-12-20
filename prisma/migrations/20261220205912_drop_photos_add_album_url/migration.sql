/*
  Warnings:

  - You are about to drop the `Photo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Photo" DROP CONSTRAINT "Photo_importedById_fkey";

-- DropForeignKey
ALTER TABLE "Photo" DROP CONSTRAINT "Photo_locationId_fkey";

-- DropForeignKey
ALTER TABLE "Photo" DROP CONSTRAINT "Photo_memoryId_fkey";

-- AlterTable
ALTER TABLE "Location" ADD COLUMN     "arrivalTime" TEXT;

-- AlterTable
ALTER TABLE "Memory" ADD COLUMN     "googlePhotosAlbumUrl" TEXT;

-- DropTable
DROP TABLE "Photo";

-- DropEnum
DROP TYPE "PhotoImportStatus";

-- CreateIndex
CREATE INDEX "Memory_diaryId_deletedAt_idx" ON "Memory"("diaryId", "deletedAt");
