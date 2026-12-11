#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const agents = readFileSync("AGENTS.md", "utf8");
const claude = readFileSync("CLAUDE.md", "utf8");
assert.equal(agents, claude, "AGENTS.md and CLAUDE.md must remain paired");
for (const source of [agents, claude]) {
  assert.match(source, /workspace_add_tasks[^.]*ручн[^.]*напомин/i);
  assert.match(source, /workspace_schedule_ai_task[^.]*AI-автозапуск/i);
  assert.match(source, /нов[^.]*решен[^.]*workspace_add_tasks/i);
  assert.match(source, /После создания[^.]*тип[^.]*автоматическ[^.]*пользовател/i);
}

const campaignTemplate = readFileSync("campaigns/template.md", "utf8");
assert.match(campaignTemplate, /Будущая проверка, после которой нужно решение[^\n]*workspace_add_tasks/);
assert.match(campaignTemplate, /Заранее одобренное автоматическое действие[^\n]*workspace_schedule_ai_task/);

console.log("Workspace project manager instructions passed");
