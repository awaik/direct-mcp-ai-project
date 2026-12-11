#!/usr/bin/env node

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootInstructions = [
  fs.readFileSync(path.join(root, "AGENTS.md"), "utf8"),
  fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8"),
];

for (const instructions of rootInstructions) {
  assert.match(instructions, /\$lidfly-support-escalation/);
  assert.match(instructions, /support_prepare_report` — прямой read-only инструмент v3/);
  assert.match(instructions, /Auto-approve[\s\S]*не заменяет согласие пользователя/);
  assert.match(instructions, /write-вызов не повторяй автоматически/);
  assert.match(
    instructions,
    /`subscription_status` используй только[\s\S]*connectivity\/auth probe[\s\S]*не включай его в обычный workflow/,
  );
  assert.match(instructions, /transport send error[\s\S]*subscription_status/);
  assert.match(instructions, /соединение восстановлено[\s\S]*исходн.*read/i);
  assert.match(instructions, /unsupported_by_provider_api/);
}

console.log("LidFly support escalation skill tests passed");
