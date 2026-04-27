import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listSkills = query({
  args: {
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { category, search, limit = 20 }) => {
    let skills = await ctx.db.query("skills").collect();
    
    if (category) {
      skills = skills.filter(s => s.category === category);
    }
    
    if (search) {
      const q = search.toLowerCase();
      skills = skills.filter(s => 
        s.name.toLowerCase().includes(q) ||
        s.displayName.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    }
    
    skills.sort((a, b) => b.downloads - a.downloads);
    return skills.slice(0, limit);
  },
});

export const getSkill = query({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const skills = await ctx.db.query("skills")
      .filter(q => q.eq(q.field("name"), name))
      .collect();
    return skills[0] || null;
  },
});

export const getSkillVersions = query({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    return await ctx.db.query("versions")
      .filter(q => q.eq(q.field("skillName"), name))
      .order("desc")
      .collect();
  },
});

export const getSkillReviews = query({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    return await ctx.db.query("reviews")
      .filter(q => q.eq(q.field("skillName"), name))
      .order("desc")
      .collect();
  },
});

export const installSkill = mutation({
  args: {
    skillName: v.string(),
    version: v.optional(v.string()),
  },
  handler: async (ctx, { skillName, version }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    const user = await ctx.db.query("users")
      .filter(q => q.eq(q.field("githubId"), identity.subject))
      .first();
    
    if (!user) throw new Error("User not found");
    
    const existing = await ctx.db.query("installations")
      .filter(q => 
        q.and(
          q.eq(q.field("userId"), user._id.toString()),
          q.eq(q.field("skillName"), skillName)
        )
      )
      .first();
    
    if (existing) {
      await ctx.db.patch(existing._id, { 
        skillVersion: version || "latest",
        installedAt: Date.now() 
      });
    } else {
      await ctx.db.insert("installations", {
        userId: user._id.toString(),
        skillName,
        skillVersion: version || "latest",
        installedAt: Date.now(),
      });
    }
    
    const skills = await ctx.db.query("skills")
      .filter(q => q.eq(q.field("name"), skillName))
      .collect();
    
    if (skills[0]) {
      await ctx.db.patch(skills[0]._id, { downloads: (skills[0].downloads || 0) + 1 });
    }
  },
});

export const getUserInstallations = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    
    const user = await ctx.db.query("users")
      .filter(q => q.eq(q.field("githubId"), identity.subject))
      .first();
    
    if (!user) return [];
    
    return await ctx.db.query("installations")
      .filter(q => q.eq(q.field("userId"), user._id.toString()))
      .collect();
  },
});

export const syncFromGitHub = mutation({
  args: { repoUrl: v.string() },
  handler: async (ctx, { repoUrl }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Admin only");
    
    const repoMatch = repoUrl.match(/github\.com[/:]([^/]+)[/]([^/]+)/);
    if (!repoMatch) throw new Error("Invalid repo URL");
    
    const [, owner, repo] = repoMatch;
    
    const octokit = new (await import("octokit")).Octokit({
      auth: process.env.GITHUB_TOKEN,
    });
    
    const { data } = await octokit.request("GET /repos/{owner}/{repo}", { owner, repo });
    
    const skillData = {
      name: repo.toLowerCase().replace(/[^a-z0-9]/g, "-"),
      displayName: data.name,
      description: data.description || "",
      fullDescription: data.description || "",
      category: "community",
      tags: data.topics || [],
      author: data.owner.login,
      authorUrl: data.owner.html_url,
      repoUrl: data.html_url,
      version: "1.0.0",
      downloads: 0,
      stars: data.stargazers_count,
      featured: false,
      verified: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    const existing = await ctx.db.query("skills")
      .filter(q => q.eq(q.field("name"), skillData.name))
      .first();
    
    if (existing) {
      await ctx.db.patch(existing._id, { ...skillData, updatedAt: Date.now() });
    } else {
      await ctx.db.insert("skills", skillData);
    }
    
    return skillData.name;
  },
});