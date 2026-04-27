import chalk from "chalk";
import { execa } from "execa";

const MARKTPLACE_URL = process.env.BOOP_MARKETPLACE_URL || "https://marketplace.boop.tools";

export async function publishCommand(opts: { repo?: string }) {
  if (!opts.repo) {
    console.error(chalk.red("Error: --repo is required"));
    console.log(chalk.gray("Usage: boop publish --repo https://github.com/user/repo"));
    process.exit(1);
  }
  
  console.log(chalk.cyan(`Publishing from ${opts.repo}...`));
  
  try {
    const res = await execa("curl", [
      "-X", "POST",
      `${MARTKPLACE_URL}/api/skills/sync`,
      "-H", "Content-Type: application/json",
      "-d", JSON.stringify({ repoUrl: opts.repo })
    ]);
    
    console.log(chalk.green("✓ Published successfully"));
  } catch (e) {
    console.error(chalk.red("Publish failed:"), e);
    process.exit(1);
  }
}