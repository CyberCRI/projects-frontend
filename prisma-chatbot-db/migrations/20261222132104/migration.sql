/*
  Warnings:

  - You are about to drop the `SideAssistant` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "AgentType" AS ENUM ('SideAssistant', 'HomeSummary');

RENAME TABLE "SideAssistant" TO "OrganizationAgent";

ALTER TABLE "OrganizationAgent"
ADD COLUMN "agentType" "AgentType" NOT NULL DEFAULT 'SideAssistant';

-- remove default agentType
ALTER TABLE "OrganizationAgent"
ALTER COLUMN "agentType"
DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationAgent_orgCode_agentType_key" ON "OrganizationAgent"("orgCode", "agentType");

-- AddForeignKey
ALTER TABLE "OrganizationAgent" ADD CONSTRAINT "OrganizationAgent_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
