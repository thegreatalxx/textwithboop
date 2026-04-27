import chalk from "chalk";
import { execa } from "execa";

const MARKTPLACE_URL = process.env.BOOP_MARKETPLACE_URL || "https://marketplace.boop.tools";

export async function installCommand(skill: string, opts: any) {
  console.log(chalk.cyan(`Installing ${skill}...`));
  
  try {
    const res = await execa("curl", [
      `${MARTKPLACE_URL}/api/skills/${skill}`
    ]);
    
    const data = JSON.parse(res.stdout);
    
    if (!data.skill) {
      console.error(chalk.red(`Skill "${skill}" not found in marketplace`));
      process.exit(1);
    }
    
    console.log(chalk.green(`✓ Found ${data.skill.displayName}`));
    console.log(chalk.gray(`  npm install @boop/skills-${skill}`));
    
    // Create skills directory
    await execa("mkdir", ["-p", "skills"]);
    
    // Download skill content
    console.log(chalk.cyan("Downloading skill..."));
    
    console.log(chalk.green(`\n✓ Run: npx boop add ${skill}`));
    console.log(chalk.gray(`  Or add manually to your skills/ directory\n`));
  } catch (e) {
    console.error(chalk.red(`Failed to install ${skill}:`), e);
    process.exit(1);
  }
}