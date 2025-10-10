/*
  Warnings:

  - The primary key for the `GatePass` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `GatePass` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_GatePass" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "purposeOfVisit" TEXT NOT NULL,
    "timeIn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "timeOut" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'active',
    "visitorId" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GatePass_visitorId_fkey" FOREIGN KEY ("visitorId") REFERENCES "Visitor" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GatePass_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES "Personnel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_GatePass" ("createdAt", "date", "id", "personnelId", "purposeOfVisit", "status", "timeIn", "timeOut", "updatedAt", "visitorId") SELECT "createdAt", "date", "id", "personnelId", "purposeOfVisit", "status", "timeIn", "timeOut", "updatedAt", "visitorId" FROM "GatePass";
DROP TABLE "GatePass";
ALTER TABLE "new_GatePass" RENAME TO "GatePass";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
