CREATE TABLE "MissionSession" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "childProfileId" TEXT NOT NULL,
  "curriculumSkillId" TEXT NOT NULL,
  "deterministicTemplateId" TEXT NOT NULL,
  "skillLabel" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "totalTasks" INTEGER NOT NULL,
  "currentTaskIndex" INTEGER NOT NULL DEFAULT 0,
  "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "MissionSession_childProfileId_fkey" FOREIGN KEY ("childProfileId") REFERENCES "ChildProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "MissionSession_curriculumSkillId_fkey" FOREIGN KEY ("curriculumSkillId") REFERENCES "CurriculumSkill" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "MissionSession_deterministicTemplateId_fkey" FOREIGN KEY ("deterministicTemplateId") REFERENCES "DeterministicTaskTemplate" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "MissionSession_childProfileId_status_startedAt_idx" ON "MissionSession"("childProfileId", "status", "startedAt");
CREATE INDEX "MissionSession_curriculumSkillId_idx" ON "MissionSession"("curriculumSkillId");

CREATE TABLE "MissionTask" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "missionSessionId" TEXT NOT NULL,
  "taskOrder" INTEGER NOT NULL,
  "prompt" TEXT NOT NULL,
  "answerFormat" TEXT NOT NULL,
  "correctAnswer" TEXT NOT NULL,
  "hintText" TEXT NOT NULL,
  "validationMetadata" TEXT NOT NULL,
  "completedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "MissionTask_missionSessionId_fkey" FOREIGN KEY ("missionSessionId") REFERENCES "MissionSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "MissionTask_missionSessionId_taskOrder_key" ON "MissionTask"("missionSessionId", "taskOrder");
CREATE INDEX "MissionTask_missionSessionId_completedAt_idx" ON "MissionTask"("missionSessionId", "completedAt");

CREATE TABLE "MissionAttempt" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "missionTaskId" TEXT NOT NULL,
  "submittedAnswer" TEXT,
  "isCorrect" BOOLEAN NOT NULL,
  "attemptType" TEXT NOT NULL,
  "attemptNumber" INTEGER NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MissionAttempt_missionTaskId_fkey" FOREIGN KEY ("missionTaskId") REFERENCES "MissionTask" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "MissionAttempt_missionTaskId_createdAt_idx" ON "MissionAttempt"("missionTaskId", "createdAt");

CREATE TABLE "ChildProgressRecord" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "childProfileId" TEXT NOT NULL,
  "missionSessionId" TEXT NOT NULL,
  "curriculumSkillId" TEXT NOT NULL,
  "practicedTopic" TEXT NOT NULL,
  "completedTaskCount" INTEGER NOT NULL,
  "completedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ChildProgressRecord_childProfileId_fkey" FOREIGN KEY ("childProfileId") REFERENCES "ChildProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ChildProgressRecord_missionSessionId_fkey" FOREIGN KEY ("missionSessionId") REFERENCES "MissionSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ChildProgressRecord_curriculumSkillId_fkey" FOREIGN KEY ("curriculumSkillId") REFERENCES "CurriculumSkill" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "ChildProgressRecord_missionSessionId_key" ON "ChildProgressRecord"("missionSessionId");
CREATE INDEX "ChildProgressRecord_childProfileId_completedAt_idx" ON "ChildProgressRecord"("childProfileId", "completedAt");

CREATE TABLE "CollectibleDefinition" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "curriculumSkillId" TEXT NOT NULL,
  "deterministicTemplateId" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "imageAlt" TEXT NOT NULL,
  "reviewStatus" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "CollectibleDefinition_curriculumSkillId_fkey" FOREIGN KEY ("curriculumSkillId") REFERENCES "CurriculumSkill" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "CollectibleDefinition_deterministicTemplateId_fkey" FOREIGN KEY ("deterministicTemplateId") REFERENCES "DeterministicTaskTemplate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "CollectibleDefinition_slug_key" ON "CollectibleDefinition"("slug");
CREATE INDEX "CollectibleDefinition_curriculumSkillId_reviewStatus_idx" ON "CollectibleDefinition"("curriculumSkillId", "reviewStatus");

CREATE TABLE "ChildCollectibleUnlock" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "childProfileId" TEXT NOT NULL,
  "collectibleDefinitionId" TEXT NOT NULL,
  "sourceMissionSessionId" TEXT NOT NULL,
  "unlockedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ChildCollectibleUnlock_childProfileId_fkey" FOREIGN KEY ("childProfileId") REFERENCES "ChildProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ChildCollectibleUnlock_collectibleDefinitionId_fkey" FOREIGN KEY ("collectibleDefinitionId") REFERENCES "CollectibleDefinition" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "ChildCollectibleUnlock_sourceMissionSessionId_fkey" FOREIGN KEY ("sourceMissionSessionId") REFERENCES "MissionSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "ChildCollectibleUnlock_childProfileId_collectibleDefinitionId_sourceMissionSessionId_key" ON "ChildCollectibleUnlock"("childProfileId", "collectibleDefinitionId", "sourceMissionSessionId");
CREATE INDEX "ChildCollectibleUnlock_childProfileId_unlockedAt_idx" ON "ChildCollectibleUnlock"("childProfileId", "unlockedAt");
