#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.join(root, "skills-source");
const pullScript = fs.readFileSync(path.join(root, "scripts/pull-lidfly-skills.mjs"), "utf8");
const pullWorkflow = fs.readFileSync(path.join(root, ".github/workflows/pull-lidfly-skills.yml"), "utf8");
const releaseLock = JSON.parse(fs.readFileSync(path.join(sourceRoot, ".lidfly-release-lock.json"), "utf8"));

assert.match(pullScript, /PUBLIC_BASE_URL = "https:\/\/lidfly\.ru\/skills-releases\/"/, "generated pull must use the fixed public release origin");
assert.match(pullScript, /PUBLIC_KEY_SPKI_BASE64 = "MCowBQYDK2VwAyEA[^\"]+"/, "generated pull must pin the dedicated public key");
assert.match(pullScript, /crypto\.verify\(null, bytes, key, signature\)/, "generated pull must verify detached Ed25519 signatures");
assert.match(pullScript, /digest\(manifestBytes\) !== latest\.manifest_digest[\s\S]*digest\(canonicalJson\(manifest\.skills\)\) !== manifest\.registry_digest/, "generated pull must verify manifest and registry digests");
assert.match(pullScript, /bytes\.byteLength !== file\.bytes \|\| digest\(bytes\) !== file\.digest/, "generated pull must verify every released file");
assert.match(pullScript, /Refusing to overwrite manually diverged projection file/, "generated pull must fail closed on manually changed files");
assert.match(pullScript, /JSON\.stringify\(previousLock\) !== JSON\.stringify\(nextLock\)/, "generated pull check must include the deterministic lock");
assert.match(pullScript, /!Number\.isInteger\(manifest\.minimum_runtime_contract_version\)/, "generated pull must reject non-integer runtime contract versions");
assert.doesNotMatch(pullScript, /bootstrap-current/, "generated pull must not expose the lock bypass used only during initial adoption");
assert.match(pullScript, /containsNonDirectoryEntry[\s\S]*fs\.rmSync\(absolute, \{ recursive: true \}\)/, "generated pull must remove released skill directories that contain only empty subdirectories");
assert.match(pullWorkflow, /workflow_dispatch:[\s\S]*pull-lidfly-skills\.mjs[\s\S]*sync-skills\.mjs --check[\s\S]*gh pr create/, "generated pull workflow must support manual verified sync and open its own PR");
assert.doesNotMatch(pullWorkflow, /^\s+schedule:/m, "generated pull must not be scheduled before the public release origin is live");
assert.match(pullWorkflow, /actions\/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1/, "checkout action must be pinned to a full commit SHA");
assert.match(pullWorkflow, /actions\/setup-node@820762786026740c76f36085b0efc47a31fe5020/, "setup-node action must be pinned to a full commit SHA");
assert.equal(releaseLock.schema_version, 1);
assert.equal(releaseLock.key_id, "lidfly-skills-2026-01");
assert.match(releaseLock.registry_digest, /^sha256:[a-f0-9]{64}$/);
assert.match(releaseLock.manifest_digest, /^sha256:[a-f0-9]{64}$/);

const skills = fs
  .readdirSync(sourceRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

// The signed release lock is the source of truth for which skills exist.
const releasedSkills = [...new Set(Object.keys(releaseLock.files).map((file) => file.split("/")[0]))].sort();
assert.deepEqual(skills, releasedSkills, "skills-source must contain exactly the skills of the signed release");

execFileSync(
  process.execPath,
  [path.join(root, "scripts/sync-skills.mjs"), "--check"],
  {
    cwd: root,
    stdio: "inherit",
  },
);

const sourceSnapshot = JSON.parse(
  execFileSync(
    process.execPath,
    [path.join(root, "scripts/sync-skills.mjs"), "--check", "--json"],
    { cwd: root, encoding: "utf8" },
  ),
);
assert.equal(sourceSnapshot.schema_version, 1);
assert.equal(sourceSnapshot.skill_count, skills.length);
assert.equal(sourceSnapshot.files.length, sourceSnapshot.file_count);
assert.match(sourceSnapshot.skills_tree_sha256, /^[a-f0-9]{64}$/);
assert.deepEqual(
  sourceSnapshot.files.map((file) => file.path),
  [...sourceSnapshot.files.map((file) => file.path)].sort((left, right) =>
    left < right ? -1 : left > right ? 1 : 0,
  ),
  "source snapshot paths must be deterministic",
);

for (const skill of skills) {
  const source = fs.readFileSync(
    path.join(sourceRoot, skill, "SKILL.md"),
    "utf8",
  );
  assert.match(source, /^---\nname: [a-z0-9-]+\ndescription: ".+"\n---\n/);
  assert.ok(
    fs.existsSync(path.join(sourceRoot, skill, "agents/openai.yaml")),
    `${skill}: agents/openai.yaml missing`,
  );

  for (const clientRoot of [
    ".agents/skills",
    ".codex/skills",
    ".claude/skills",
    ".openclaw/skills",
  ]) {
    const skillDir = path.join(root, clientRoot, skill);
    assert.equal(
      fs.readFileSync(path.join(skillDir, "SKILL.md"), "utf8"),
      source,
      `${clientRoot}/${skill} must match canonical SKILL.md`,
    );
    assert.ok(
      fs.existsSync(path.join(skillDir, "agents/openai.yaml")),
      `${clientRoot}/${skill}: agents/openai.yaml missing`,
    );
    assert.ok(
      !fs.existsSync(path.join(skillDir, "openai.yaml")),
      `${clientRoot}/${skill}: legacy root openai.yaml remains`,
    );
  }
}

for (const relativePath of fs.readdirSync(sourceRoot, { recursive: true })) {
  if (!relativePath.endsWith(".md")) continue;
  const source = fs.readFileSync(path.join(sourceRoot, relativePath), "utf8");
  assert.doesNotMatch(
    source,
    /`(?:LEGAL|PROJECTS)\.md`/,
    `${relativePath}: external project-only reference remains`,
  );
}

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
assert.doesNotMatch(
  readme,
  /^(?:search_skills|get_skill|get_skill_resource)$/m,
  "README must not advertise unavailable MCP meta-tools",
);
assert.match(
  readme,
  /^get_write_operation_status$/m,
  "README must list the write-operation status tool used by current v3 workflows",
);
assert.match(
  readme,
  /^\| `lidfly-site-commerce` \|[^\n]*SEO\/social metadata[^\n]*Schema\.org[^\n]*RSS[^\n]*feeds \|$/m,
  "README must describe the expanded LidFly site/Commerce skill scope",
);

const agentsRules = fs.readFileSync(path.join(root, "AGENTS.md"), "utf8");
const claudeRules = fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8");
assert.equal(agentsRules, claudeRules, "AGENTS.md and CLAUDE.md must stay synchronized");
// Codex embeds at most 32 KiB of AGENTS.md (project_doc_max_bytes) and silently drops the rest;
// the budget is shared with nested AGENTS.md files the user adds, so keep headroom.
const agentsRulesBytes = Buffer.byteLength(agentsRules, "utf8");
assert.ok(
  agentsRulesBytes <= 28 * 1024,
  `AGENTS.md is ${agentsRulesBytes} bytes; keep it within 28 KiB and move details into skills`,
);
assert.match(
  agentsRules,
  /lidfly_get_css[\s\S]*lidfly_update_page_css[\s\S]*lidfly_update_site_css[\s\S]*expected_custom_css_sha256[\s\S]*Не передавай `custom_css` в `lidfly_update_page`[\s\S]*64 KiB/,
  "project rules must route custom CSS through its dedicated tools",
);

const pluginFixtureRoot = fs.mkdtempSync(
  path.join(os.tmpdir(), "lidfly-plugin-skills-sync-"),
);
try {
  const pluginRoot = path.join(pluginFixtureRoot, "plugins/lidfly");
  const pluginSkills = path.join(pluginRoot, "skills");
  fs.mkdirSync(path.join(pluginRoot, ".codex-plugin"), { recursive: true });
  fs.writeFileSync(
    path.join(pluginRoot, ".codex-plugin/plugin.json"),
    `${JSON.stringify({ name: "lidfly", skills: "./skills/" }, null, 2)}\n`,
  );
  execFileSync(
    process.execPath,
    [
      path.join(root, "scripts/sync-skills.mjs"),
      "--plugin-target",
      pluginSkills,
    ],
    { cwd: root, stdio: "pipe" },
  );
  execFileSync(
    process.execPath,
    [
      path.join(root, "scripts/sync-skills.mjs"),
      "--check",
      "--plugin-target",
      pluginSkills,
    ],
    { cwd: root, stdio: "pipe" },
  );
  assert.equal(
    fs
      .readdirSync(pluginSkills, { withFileTypes: true })
      .filter((entry) => entry.isDirectory()).length,
    skills.length,
    "plugin target must contain all canonical skills",
  );

  const provenanceTarget = path.join(pluginFixtureRoot, "provenance-target");
  const provenancePluginRoot = path.join(provenanceTarget, "plugins/lidfly");
  fs.mkdirSync(path.join(provenancePluginRoot, ".codex-plugin"), {
    recursive: true,
  });
  fs.writeFileSync(
    path.join(provenancePluginRoot, ".codex-plugin/plugin.json"),
    `${JSON.stringify(
      { name: "lidfly", version: "1.0.0", skills: "./skills/" },
      null,
      2,
    )}\n`,
  );
  const firstPreparation = JSON.parse(
    execFileSync(
      process.execPath,
      [
        path.join(root, "scripts/prepare-plugin-sync.mjs"),
        "--target-repo",
        provenanceTarget,
      ],
      { cwd: root, encoding: "utf8" },
    ),
  );
  assert.equal(firstPreparation.changed, true);
  assert.equal(firstPreparation.plugin_version, "1.0.1");
  const preparedLock = JSON.parse(
    fs.readFileSync(
      path.join(provenancePluginRoot, "skills-source.lock.json"),
      "utf8",
    ),
  );
  assert.equal(
    preparedLock.skills_tree_sha256,
    sourceSnapshot.skills_tree_sha256,
  );
  assert.match(preparedLock.source.commit, /^[a-f0-9]{40}$/);
  assert.ok(
    fs.existsSync(path.join(provenanceTarget, "plugin-releases/1.0.1.json")),
  );
  const repeatedPreparation = JSON.parse(
    execFileSync(
      process.execPath,
      [
        path.join(root, "scripts/prepare-plugin-sync.mjs"),
        "--target-repo",
        provenanceTarget,
      ],
      { cwd: root, encoding: "utf8" },
    ),
  );
  assert.equal(repeatedPreparation.changed, false);
  assert.equal(
    JSON.parse(
      fs.readFileSync(
        path.join(provenancePluginRoot, ".codex-plugin/plugin.json"),
        "utf8",
      ),
    ).version,
    "1.0.1",
    "idempotent preparation must not bump the plugin twice",
  );

  fs.writeFileSync(path.join(pluginSkills, "unexpected.txt"), "preserve me");
  assert.throws(
    () =>
      execFileSync(
        process.execPath,
        [
          path.join(root, "scripts/sync-skills.mjs"),
          "--plugin-target",
          pluginSkills,
        ],
        { cwd: root, stdio: "pipe" },
      ),
    "plugin sync must refuse an unmanaged target file",
  );
  fs.unlinkSync(path.join(pluginSkills, "unexpected.txt"));

  const generatedManifestPath = path.join(
    pluginSkills,
    ".lidfly-generated-skills.json",
  );
  const generatedManifest = JSON.parse(
    fs.readFileSync(generatedManifestPath, "utf8"),
  );
  generatedManifest.skills["escaped-skill"] = {
    "../outside.txt": "a".repeat(64),
  };
  fs.writeFileSync(
    generatedManifestPath,
    `${JSON.stringify(generatedManifest, null, 2)}\n`,
  );
  assert.throws(
    () =>
      execFileSync(
        process.execPath,
        [
          path.join(root, "scripts/sync-skills.mjs"),
          "--plugin-target",
          pluginSkills,
        ],
        { cwd: root, stdio: "pipe" },
      ),
    "plugin sync must reject traversal in a previous generated manifest",
  );
} finally {
  fs.rmSync(pluginFixtureRoot, { recursive: true });
}

assert.equal(
  fs
    .readdirSync(path.join(root, ".agents/skills"), { recursive: true })
    .filter((item) => path.basename(item) === "skill.md").length,
  0,
  "lowercase .agents skill.md files remain",
);

// Skill wording is authored and tested in direct-mcp and arrives here as a signed release;
// it cannot be fixed in this repository, so this suite checks only structure and own files.
console.log("All skill structure and workflow tests passed");
