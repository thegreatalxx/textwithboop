import chalk from "chalk";
import { execa } from "execa";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const MARKTPLACE_URL = process.env.BOOP_MARKETPLACE_URL || "https://marketplace.boop.tools";

export async function installCommand(skill: string, opts: { global?: boolean; version?: string }) {
  console.log(chalk.cyan(`Installing ${skill}...`));
  
  try {
    // Check if it's a local skill
    if (existsSync(`./skills/${skill}`)) {
      console.log(chalk.yellow("Installing from local skill directory"));
      await installLocalSkill(skill);
      return;
    }
    
    // Add to skills-lock.json
    await updateLockFile(skill, opts.version);
    
    // Run the installation
    await execa("npx", ["boop", "install", skill], { stdio: "inherit" });
    
    console.log(chalk.green(`✓ Installed ${skill}`));
  } catch (e) {
    console.error(chalk.red(`Failed to install ${skill}:`), e);
    process.exit(1);
  }
}

async function installLocalSkill(skill: string) {
  const skillPath = `./skills/${skill}`;
  const skillFile = `${skillPath}/SKILL.md`;
  
  if (!existsSync(skillFile)) {
    throw new Error(`Skill not found at ${skillFile}`);
  }
  
  // Create local .boop directory
  await execa("mkdir", ["-p", ".boop/skills"]);
  await execa("cp", ["-r", skillPath, `.boop/skills/${skill}`]);
}

async function updateLockFile(skill: string, version?: string) {
  try {
    const lockContent = await readFile("./skills-lock.json", "utf-8");
    const lock = JSON.parse(lockContent);
    
    lock.skills[skill] = {
      source: skill,
      sourceType: "local",
      version: version || "latest",
      installedAt: Date.now(),
    };
    
    await import("node:fs/promises").then(fs => 
      fs.writeFile("./skills-lock.json", JSON.stringify(lock, null, 2))
    );
  } catch {
    // File doesn't exist, create it
  }
}

export async function searchCommand(query: string) {
  console.log(chalk.cyan(`Searching for "${query}"...`));
  
  try {
    const { stdout } = await execa("curl", [
      `${MARTKPLACE_URL}/api/skills?search=${encodeURIComponent(query)}`
    ]);
    
    const data = JSON.parse(stdout);
    const skills = data.skills || [];
    
    if (skills.length === 0) {
      console.log(chalk.yellow("No skills found"));
      return;
    }
    
    console.log();
    for (const skill of skills) {
      console.log(chalk.bold(`${skill.displayName}`) + chalk.gray(` (${skill.name})`));
      console.log(`  ${skill.description}`);
      console.log(chalk.gray(`  by ${skill.author} • ${skill.downloads} downloads`));
      console.log();
    }
  } catch (e) {
    console.error(chalk.red("Search failed:"), e);
  }
}

export async function listCommand(opts: { global?: boolean }) {
  try {
    const lockContent = await readFile("./skills-lock.json", "utf-8");
    const lock = JSON.parse(lockContent);
    
    const skills = Object.entries(lock.skills || {});
    
    if (skills.length === 0) {
      console.log(chalk.yellow("No skills installed"));
      return;
    }
    
    console.log(chalk.bold("Installed skills:\n"));
    for (const [name, info] of skills) {
      console.log(chalk.bold(name));
      console.log(`  Version: ${(info as any).version}`);
      console.log(`  Source: ${(info as any).sourceType}`);
      console.log();
    }
  } catch {
    console.log(chalk.yellow("No skills installed (no skills-lock.json found)"));
  }
}

export async function publishCommand(opts: { repo?: string; directory?: string }) {
  if (!opts.repo && !opts.directory) {
    console.error(chalk.red("Either --repo or --directory required"));
    process.exit(1);
  }
  
  if (opts.repo) {
    console.log(chalk.cyan(`Publishing from ${opts.repo}...`));
    
    try {
      await execa("curl", ["-X", "POST", `${MARTKPLACE_URL}/api/skills/sync`, "-d", `repo=${opts.repo}`]);
      console.log(chalk.green("✓ Published successfully"));
    } catch (e) {
      console.error(chalk.red("Publish failed:"), e);
    }
  }
}