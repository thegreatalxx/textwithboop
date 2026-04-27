#!/usr/bin/env node

import chalk from "chalk";
import { execa } from "execa";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const MARKTPLACE_URL = process.env.BOOP_MARKETPLACE_URL || "http://localhost:3001";

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command) {
    showHelp();
    return;
  }

  switch (command) {
    case "install":
    case "i":
      await install(args[1], args[2]);
      break;
    case "search":
    case "s":
      await search(args[1]);
      break;
    case "list":
    case "ls":
      await list();
      break;
    case "add":
      await add(args[1]);
      break;
    case "remove":
    case "uninstall":
    case "rm":
      await remove(args[1]);
      break;
    case "-v":
    case "--version":
      console.log("boop v1.0.0");
      break;
    case "help":
    case "-h":
    case "--help":
      showHelp();
      break;
    default:
      console.log(chalk.red(`Unknown command: ${command}`));
      showHelp();
  }
}

async function install(skill, opts = {}) {
  if (!skill) {
    console.log(chalk.red("Usage: boop install <skill>"));
    process.exit(1);
  }

  console.log(chalk.cyan(`Installing ${skill}...`));

  try {
    const res = await execa("curl", [
      `${MARTKPLACE_URL}/api/skills/${skill}`
    ]);

    const data = JSON.parse(res.stdout);

    if (!data.skill) {
      console.log(chalk.yellow(`Skill "${skill}" not found, trying as local skill...`));
      
      const skillDir = `./skills/${skill}`;
      if (!existsSync(skillDir)) {
        console.log(chalk.red(`Skill not found in marketplace or local`));
        process.exit(1);
      }
      
      await addLocalSkill(skill);
      return;
    }

    console.log(chalk.green(`✓ Found ${data.skill.displayName}`));

    const skillDir = `./skills/${skill}`;
    await mkdir(skillDir, { recursive: true });

    await writeFile(`${skillDir}/SKILL.md`, data.skill.fullDescription || data.skill.description);

    await updateLockFile(skill, {
      source: MARKTPLACE_URL,
      sourceType: "marketplace",
      version: data.skill.version,
    });

    console.log(chalk.green(`\n✓ Installed ${skill}`));
    console.log(chalk.gray(`  Run: npx boop add ${skill} to activate`));
  } catch (e) {
    console.log(chalk.red(`Failed to install ${skill}:`), e.message);
    process.exit(1);
  }
}

async function add(skill) {
  if (!skill) {
    console.log(chalk.red("Usage: boop add <skill>"));
    process.exit(1);
  }

  console.log(chalk.cyan(`Adding ${skill} to active skills...`));

  try {
    const skillPath = `./skills/${skill}`;
    
    if (!existsSync(skillPath)) {
      console.log(chalk.red(`Skill "${skill}" not found. Run: boop install ${skill} first`));
      process.exit(1);
    }

    const config = await loadConfig();
    
    if (!config.activeSkills) config.activeSkills = [];
    if (!config.activeSkills.includes(skill)) {
      config.activeSkills.push(skill);
      await saveConfig(config);
    }

    console.log(chalk.green(`✓ Added ${skill} to active skills`));
  } catch (e) {
    console.error(chalk.red("Failed to add skill:"), e.message);
    process.exit(1);
  }
}

async function remove(skill) {
  if (!skill) {
    console.log(chalk.red("Usage: boop remove <skill>"));
    process.exit(1);
  }

  try {
    const config = await loadConfig();
    
    if (config.activeSkills) {
      config.activeSkills = config.activeSkills.filter(s => s !== skill);
      await saveConfig(config);
    }

    console.log(chalk.green(`✓ Removed ${skill}`));
  } catch (e) {
    console.error(chalk.red("Failed to remove skill:"), e.message);
    process.exit(1);
  }
}

async function search(query) {
  if (!query) {
    console.log(chalk.red("Usage: boop search <query>"));
    process.exit(1);
  }

  console.log(chalk.cyan(`Searching for "${query}"...`));

  let skills = [];

  try {
    const res = await execa("curl", [
      `${MARTKPLACE_URL}/api/skills?search=${encodeURIComponent(query)}`
    ]);
    const data = JSON.parse(res.stdout);
    skills = data.skills || [];
  } catch {
    console.log(chalk.gray("Marketplace unavailable, searching locally..."));
  }

  const localSkills = await findLocalSkills();
  const q = query.toLowerCase();
  const localMatches = localSkills.filter(s => 
    s.name.toLowerCase().includes(q) ||
    s.displayName?.toLowerCase().includes(q) ||
    s.description?.toLowerCase().includes(q)
  );
  
  skills = [...skills, ...localMatches];

  if (skills.length === 0) {
    console.log(chalk.yellow("No skills found"));
    return;
  }

  console.log();
  for (const skill of skills) {
    console.log(chalk.bold(`${skill.displayName || skill.name}`) + chalk.gray(` (${skill.name})`));
    console.log(`  ${skill.description || ""}`);
    console.log(chalk.gray(`  by ${skill.author || "local"} • ${skill.downloads || 0} downloads • ${skill.stars || 0} stars${skill.sourceType === "local" ? " • local" : ""}`));
    console.log();
  }
}

async function findLocalSkills() {
  const skills = [];
  const dir = "./skills";
  
  if (!existsSync(dir)) return skills;
  
  try {
    const { readdir, readFile } = await import("node:fs/promises");
    const entries = await readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      if (entry.isDirectory()) {
        const pkgPath = `${dir}/${entry.name}/package.json`;
        try {
          const pkgContent = await readFile(pkgPath, "utf-8");
          const pkg = JSON.parse(pkgContent);
          skills.push({
            name: pkg.name || entry.name,
            displayName: pkg.displayName,
            description: pkg.description,
            author: pkg.author || "local",
            downloads: 0,
            stars: 0,
            sourceType: "local",
          });
        } catch {}
      }
    }
  } catch {}
  
  return skills;
}

async function list() {
  try {
    const config = await loadConfig();
    const skills = config.activeSkills || [];

    if (skills.length === 0) {
      console.log(chalk.yellow("No skills installed"));
      return;
    }

    console.log(chalk.bold("Active skills:\n"));
    for (const skill of skills) {
      console.log(chalk.green("✓") + " " + skill);
    }
  } catch {
    console.log(chalk.yellow("No skills installed"));
  }
}

async function addLocalSkill(skill) {
  const config = await loadConfig();
  
  if (!config.activeSkills) config.activeSkills = [];
  if (!config.activeSkills.includes(skill)) {
    config.activeSkills.push(skill);
    await saveConfig(config);
  }

  console.log(chalk.green(`\n✓ Activated ${skill}`));
}

async function updateLockFile(skill, info) {
  try {
    const content = await readFile("./skills-lock.json", "utf-8");
    const lock = JSON.parse(content);
    
    lock.skills[skill] = { ...info, installedAt: Date.now() };
    
    await writeFile("./skills-lock.json", JSON.stringify(lock, null, 2));
  } catch {
    const lock = { version: 1, skills: { [skill]: { ...info, installedAt: Date.now() } } };
    await writeFile("./skills-lock.json", JSON.stringify(lock, null, 2));
  }
}

async function loadConfig() {
  try {
    const content = await readFile("./boop.json", "utf-8");
    return JSON.parse(content);
  } catch {
    return {};
  }
}

async function saveConfig(config) {
  await writeFile("./boop.json", JSON.stringify(config, null, 2));
}

function showHelp() {
  console.log(`
${chalk.bold("Boop CLI")} - Install and manage skills for your Boop agent

${chalk.cyan("Usage:")}
  boop <command> [options]

${chalk.cyan("Commands:")}
  install, i <skill>    Install a skill from the marketplace
  add, a <skill>       Add a skill to active skills
  remove, rm <skill>   Remove a skill from active skills
  search, s <query>    Search the marketplace
  list, ls            List active skills

${chalk.cyan("Examples:")}
  boop install youtube-script-writer
  boop add youtube-script-writer
  boop search video
  boop list
`);
}

main();