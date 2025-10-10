-- Create a new table with the desired schema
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
    CONSTRAINT "new_GatePass_visitorId_fkey" FOREIGN KEY ("visitorId") REFERENCES "Visitor" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "new_GatePass_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES "Personnel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Copy the data from the old table to the new table
INSERT INTO "new_GatePass" ("date", "purposeOfVisit", "timeIn", "timeOut", "status", "visitorId", "personnelId", "createdAt", "updatedAt")
SELECT "date", "purposeOfVisit", "timeIn", "timeOut", "status", "visitorId", "personnelId", "createdAt", "updatedAt" FROM "GatePass";

-- Drop the old table
DROP TABLE "GatePass";

-- Rename the new table to the original name
ALTER TABLE "new_GatePass" RENAME TO "GatePass";