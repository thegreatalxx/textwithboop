import { defineTable } from "convex/server";

export const skillTables = {
  skills: defineTable({
    name: "string",
    displayName: "string",
    description: "string",
    fullDescription: "string",
    category: "string",
    tags: "array<string>",
    author: "string",
    authorUrl: "optional<string>",
    repoUrl: "string",
    npmPackage: "optional<string>",
    version: "string",
    downloads: "number",
    stars: "number",
    featured: "boolean",
    verified: "boolean",
    createdAt: "number",
    updatedAt: "number",
  }).index("name", ["name"]).index("category", ["category"])
    .index("featured", ["featured"]).index("downloads", ["downloads"]),
    
  versions: defineTable({
    skillName: "string",
    version: "string",
    content: "string",
    changelog: "string",
    minBoopVersion: "optional<string>",
    createdAt: "number",
  }).index(["skillName", "version"], ["skillName", "version"]),
  
  reviews: defineTable({
    skillName: "string",
    userId: "string",
    rating: "number",
    comment: "string",
    createdAt: "number",
  }).index("skillName", ["skillName"]).index("userId", ["userId"]),
};