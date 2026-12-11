---
description: Build or update the Graphify knowledge graph for this project
---

Use the installed Graphify CLI skill to build or update the knowledge graph.

Target: $ARGUMENTS

1. Read `AGENTS.md` and inspect the repository root.
2. Locate and read the Graphify skill instructions. Check `.opencode/skills/graphify/SKILL.md`; if absent, check the global OpenCode skill at `~/.config/opencode/skills/graphify/SKILL.md`.
3. Follow the installed skill's current instructions exactly. Do not invent Graphify CLI flags or commands.
4. If no target argument is supplied, use the current project directory.
5. Execute the Graphify CLI workflow to build or update the graph.
6. Verify the output and report files created/updated, warnings, and failures.
7. Do not modify application source files as part of graph generation unless the Graphify skill explicitly requires it.
8. If the CLI or skill is unavailable, stop and explain the missing component. Do not claim the graph was generated.
