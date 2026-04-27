import { defineSchema } from "convex/server";
import { authTables } from "./authTables.js";
import { skillTables } from "./skillTables.js";

export default defineSchema({
  ...authTables,
  ...skillTables,
});