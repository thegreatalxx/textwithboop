import chalk from "chalk";
import { execa } from "execa";

const MARKTPLACE_URL = process.env.BOOP_MARKETPLACE_URL || "https://marketplace.boop.tools";

export async function searchCommand(query: string) {
  console.log(chalk.cyan(`Searching for "${query}"...`));
  
  try {
    const res = await execa("curl", [
      `${MARTKPLACE_URL}/api/skills?search=${encodeURIComponent(query)}`
    ]);
    
    const data = JSON.parse(res.stdout);
    const skills = data.skills || [];
    
    if (skills.length === 0) {
      console.log(chalk.yellow("No skills found"));
      return;
    }
    
    console.log();
    for (const skill of skills) {
      console.log(chalk.bold(`${skill.displayName}`) + chalk.gray(` (${skill.name})`));
      console.log(`  ${skill.description}`);
      console.log(chalk.gray(`  by ${skill.author} • ${skill.downloads} downloads • ${skill.stars} stars`));
      console.log();
    }
  } catch (e) {
    console.error(chalk.red("Search failed:"), e);
  }
}