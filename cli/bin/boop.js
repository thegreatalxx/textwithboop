#!/usr/bin/env node

import chalk from "chalk";
import { Command } from "commander";
import { installCommand } from "../src/commands/install.js";
import { searchCommand } from "../src/commands/search.js";
import { publishCommand } from "../src/commands/publish.js";

const program = new Command();

program
  .name("boop")
  .description("Boop CLI - Install skills for your Boop agent")
  .version("1.0.0");

program
  .command("install <skill>")
  .description("Install a skill from the marketplace")
  .option("-g, --global", "Install globally")
  .option("-v, --version <version>", "Specific version to install")
  .action(installCommand);

program
  .command("search <query>")
  .description("Search the marketplace for skills")
  .action(searchCommand);

program
  .command("publish")
  .description("Publish a skill to the marketplace")
  .option("-r, --repo <url>", "GitHub repository URL")
  .action(publishCommand);

program.parse();