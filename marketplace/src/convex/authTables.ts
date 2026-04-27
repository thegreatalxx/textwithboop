import { defineTable } from "convex/server";

export const authTables = {
  users: defineTable({
    githubId: "string",
    username: "string",
    name: "string",
    email: "string",
    avatarUrl: "string",
    createdAt: "number",
  }).index("githubId", ["githubId"]),
  
  installations: defineTable({
    userId: "string",
    skillName: "string",
    skillVersion: "string",
    installedAt: "number",
  }).index("userId", ["userId"]).index("skillName", ["skillName"])
    .index(["userId", "skillName"], ["userId", "skillName"]),
};