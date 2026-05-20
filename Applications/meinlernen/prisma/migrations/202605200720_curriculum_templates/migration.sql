CREATE TABLE "CurriculumSkill" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "topic" TEXT NOT NULL,
  "childLabel" TEXT NOT NULL,
  "sourceReference" TEXT NOT NULL,
  "reviewStatus" TEXT NOT NULL,
  "gradeSuitability" TEXT NOT NULL,
  "difficultyBand" TEXT NOT NULL,
  "competencyReference" TEXT NOT NULL,
  "prerequisites" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE UNIQUE INDEX "CurriculumSkill_slug_key" ON "CurriculumSkill"("slug");
CREATE INDEX "CurriculumSkill_topic_reviewStatus_idx" ON "CurriculumSkill"("topic", "reviewStatus");

CREATE TABLE "DeterministicTaskTemplate" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "curriculumSkillId" TEXT NOT NULL,
  "promptTitle" TEXT NOT NULL,
  "parameters" TEXT NOT NULL,
  "solutionLogic" TEXT NOT NULL,
  "acceptedAnswerFormat" TEXT NOT NULL,
  "hints" TEXT NOT NULL,
  "validation" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "DeterministicTaskTemplate_curriculumSkillId_fkey" FOREIGN KEY ("curriculumSkillId") REFERENCES "CurriculumSkill" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "DeterministicTaskTemplate_slug_key" ON "DeterministicTaskTemplate"("slug");
CREATE INDEX "DeterministicTaskTemplate_curriculumSkillId_idx" ON "DeterministicTaskTemplate"("curriculumSkillId");
