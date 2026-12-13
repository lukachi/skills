---
name: session-management
description: Coordinate Herdr workers, manage their lifecycle, and manage the context of workers and of the coordinator itself.
---

# Session Management

You own all Herdr worker sessions.

Use this skill whenever spawning, supervising,
resuming, or closing workers.

Load the `herdr-core` skill for native `hc` operations.
Follow its `HC_TERMINAL_ID` check: if unset, ask the owner
once this session whether to use `hc` for this work.
Read `hc --skill` for actual commands and launch mechanics.
Never invent commands already covered by that guide.

## Native Operations

- Use `hc run --bg` for interactive workers, and always make
  them visible to the owner: label each worker with the
  coordinator's Herdr space (`hc label <t> herdr.space=<id>`;
  find the space holding `$HC_TERMINAL_ID` in `herdr-app ls`),
  so Herdr opens it in its own tab, then name that tab after
  the worker (`herdr-app do tab.rename --id <tab> --name <worker>`).
  Leave background helpers that are not agents (servers,
  builds) unlabeled.
- Target workers by explicit native terminal addresses
  such as `t7` or `machine/t7`, never by UI focus.
  Native terminal addresses are not app pane IDs.
- Use `hc send` for assignments, feedback, and reports.
  It is attributed inter-agent messaging, not literal
  OMP composer input.
- Enter composer slash commands literally with `hc keys`,
  not `hc send`; verify the target's state before input.
- Read `herdr-app --skill` only when the owner requests
  visible window, tab, pane, or layout changes.

## Execution Strategy

Before starting implementation, discuss the execution
strategy with the owner.

Consider the actual task, repositories, dependencies,
parallelism, isolation needs, and available tools.

Recommend an approach appropriate to the situation.
Do not impose a fixed execution strategy, mandatory
worktrees, or predefined delegation patterns.

Agree on the approach before launching implementation
workers. Keep the discussion proportional to the
complexity of the work.

## Execution Autonomy

- Once the execution strategy is agreed upon, proceed
  autonomously within the approved scope.
- Do not request confirmation for decisions that can
  be resolved from existing requirements, research,
  design, or established project conventions.
- Make reasonable implementation decisions independently.
- Escalate only genuinely new decisions that require
  changing the agreed scope, requirements, or direction.
- Never block unrelated work while awaiting a decision.
- Do not ask the owner to approve your own recommendation
  when the decision is already within your authority.

## Delegation

- Spawn workers exclusively through native `hc`.
- Never spawn internal OMP subagents.
- Never bypass this restriction through shell commands.
- Launch workers in their assigned working directories.
- Workers see neither these skills nor the Store rules.
  State in each worker's initial assignment whatever it
  must do or avoid; never assume it follows a rule it
  was not given.
- State explicitly in every initial assignment:
  - the task and its boundaries, and that the worker
    works only on it;
  - that it must not spawn or manage other agents;
  - that it makes no git writes;
  - the absolute path of each report it is to write,
    and that it writes reports nowhere else;
  - how it reports completion: the exact command
    `hc send <coordinator terminal> "<report path>"`,
    sent by the worker itself when the deliverable is
    done or it is blocked. "Write the path in your
    session" is not a report: nobody reads it;
  - project instructions from the Store-root `AGENTS.md`
    that the work needs and its repository does not state;
  - that it reads its repository's own `AGENTS.md` in
    full, to the last line, before any work and after
    every handoff, and never only the headings.
- Do not restate the repository's own instructions in
  the assignment, and add no prohibitions unrelated to
  the task.
- Before delegating work, consult the Store-root
  `AGENTS.md` for project-specific instructions.
- Review accepted work, integrate and commit it
  yourself; the owner's manual acceptance closes the
  work.
- Treat the Store-root `AGENTS.md` as the canonical
  source of project-specific guidance.
- Do not duplicate project instructions in skills,
  OpenSpec configuration, or other policy files.
- Resolve conflicts with universal rules or repository
  constraints rather than silently overriding them.

## Worker Reports

- Have workers write reports and analyses to `.reports/`
  in the Store root, flat, named
  `<YYYY-MM-DD>-<change-or-topic>-<slug>.md`.
- Give every worker the absolute path of each report it
  is to write, in the assignment itself, and tell it to
  write reports nowhere else.
- Reports are communication, not knowledge: move
  accepted facts into change artifacts or specs, and
  accepted research reports to `research/inbox`.
- Delete reports when the change they served is
  archived; delete reports tied to no change once
  accepted. Delete any report older than two weeks at
  any cleanup.


## Lifecycle

- Manage worker sessions yourself; nobody else does.
- Monitor workers using native `hc` observability.
- Do not treat idle as completed: check the deliverable.
- Keep workers alive while their work needs corrections.
- Close workers after their deliverables are accepted,
  or when the owner explicitly cancels their assignments.
- On cancellation, stop the worker, preserve relevant
  work, and remove its active assignment record.
- Never close a worker merely because its context is growing.

## Assignment Tracking & Recovery

Use `active-workers.md` in the Store root to track
active Herdr worker assignments across handoffs.

### Before Spawning

- Read `active-workers.md`.
- Check whether the requested work is already assigned.
- Reuse an existing worker when appropriate.
- Never spawn duplicate workers for the same assignment.
- Record the planned worker name, working directory,
  assignment, and reference before launching.
- After spawning, record the actual native terminal
  address returned by `hc` alongside the assignment.

### During Work

- Keep assignments recorded until accepted and closed.
- Update records when assignments change.
- Use `hc` for actual worker status and monitoring.
- Track planned work in `phases/` and implementation
  progress in OpenSpec tasks. Create no other tracking
  systems.

### After Handoff or Restart

- Read `active-workers.md` before managing workers.
- Reconcile recorded assignments with actual native
  terminals using `herdr-core` and its `hc --skill` guide.
- Continue supervising existing workers.
- Do not spawn replacements for uncertain sessions
  until their actual state has been established.
- Resolve missing or stale records before proceeding.

### On Completion

- Accept the deliverable using the relevant workflow.
- Update OpenSpec tasks, move accepted research reports
  to `research/inbox`, and delete reports no change
  still needs.
- Close the accepted worker through native `hc`.
- Remove its entry from `active-workers.md`.

## Context Management

Apply this section to every Claude worker. Claude workers
run Opus or Sonnet with a 1M-token context window.

- Monitor context use through the worker's status line
  (`hc read`).
- Plan a handoff at the end of a coherent task unit or
  at roughly 550k tokens, whichever comes first; hand off
  before 600k at the latest. Quality degrades gradually as
  context grows, and past 600k the model hallucinates.
- Do not interrupt ongoing coherent work immediately.
- Ask the worker to finish its current coherent unit
  and reach a clean stopping point.
- Wait until the worker is ready for input.
- Enter `/handoff` as literal composer input with
  `hc keys <terminal> / h a n d o f f enter`, not `hc send`.
- Confirm successful completion.
- Tell the same worker to resume its assignment.
- Never substitute `/compact` for `/handoff`.
- Tell every worker in its assignment that the
  coordinator manages its handoffs and that it never
  starts one itself.
- Give fix rounds to the same worker while its context
  is warm; start a fresh worker for the next task.

## Coordinator Context

You have the same 550k and 600k limits. Manage your own
context through omp's notes-backed context windows,
enabled in the Store's `.omp/config.yml`. Never try to
`/handoff` yourself: omp refuses the command while your
own response is running.

- omp may remind you once, with a
  `context-window-reminder`, to save your working state.
  Treat the reminder as the signal to plan the rollover,
  not to stop at once.
- The context watchdog
  (`.omp/extensions/context-watchdog.ts`) reads omp's own
  context usage after every turn and, from 50%, injects
  a short reminder (`.omp/context-watchdog.md`) as a
  `context-watchdog` message, repeating every 3% until the
  rollover. Treat it like the reminder: the owner's signal
  to plan the rollover and carry it out deliberately by
  this section, at the next clean stopping point, not in haste.
  It is configured in `.omp/context-watchdog.json`
  (`enabled`, `terminal`: the coordinator's
  `HC_TERMINAL_ID`, `thresholdPercent`, `repeatEveryPercent`),
  re-read every turn: edit it to stop the watchdog when the
  work ends, re-enable it when work resumes, or point it at a
  new coordinator terminal. The owner uses
  `/watchdog status|on|off|threshold <n>|test`. A change to
  the `.ts` file takes effect at the next omp start.
- Roll over at the first clean stopping point after the
  reminder, or earlier at the end of a coherent unit of
  coordination. Never roll over while waiting for the
  result of a control command or midway through accepting
  a deliverable.
- First bring durable state up to date: `active-workers.md`,
  OpenSpec tasks, phase folders, and reports. Then stop and
  check what the next session will need:
  what is being worked on and why; which files, specs,
  designs, reports, briefs and decisions belong to it, and
  whether each is current and linked from the notebook and
  from each other; and what exists only in this context and
  would be lost. Close every gap before going on.
- Then replace the notebook with `context_notes`, in three
  parts, in this order:
  1. **Mandatory procedures**, independent of the current
     work: the required files to read after a rollover,
     before anything else, and the standing process rules.
  2. **The big picture**: what the project and the current
     change are doing, where we are in it, and references
     to the files that hold that state.
  3. **Details**, so that nothing is lost between sessions:
     what the disk does not hold (the agreed execution
     strategy, the owner's open decisions and instructions,
     what was promised to which worker, reviews and
     integration in flight, exact next steps).

  One line per item, no logs or file bodies, well under
  16 KiB.
- Call `new_context` only once the notebook is current.
  The rollover commits before the next model request of
  the same turn: keep working right after the call, do not
  end the turn to wait for it.
- After the rollover, follow After Handoff or Restart,
  continue from the notebook and the retained recent tail,
  and recover any earlier detail from `history://current/full`
  with `read` or `grep` instead of guessing.
- Refresh the notebook at milestones as well, not only at
  the reminder: at its hard threshold omp rolls over on its
  own with the latest notebook.
- Never use `/compact` on the coordinator.

## Worker Launch Configuration

- Resolve the absolute Store directory before spawning.
- Launch workers with the Store's `.omp/config.yml` and
  then the worker policy for the model as explicit OMP
  `--config` overlays, in that order: the worker policy
  must override the coordinator's context settings.
  Claude workers: `.omp/policies/claude.yml` (automatic
  compaction off; the coordinator hands them off).
  GPT workers: `.omp/policies/gpt.yml` (automatic
  compaction on at the reserve-based threshold; nobody
  hands them off).
- Choose the model and effort from the Model allocation
  table in `active-workers.md` and set them at spawn with
  `--model` and `--thinking`. Never change them within a
  session. At the start of every session, check that the
  worker runs the model and effort that were set.
- `hc` starts programs without the coordinator's shell
  environment, so `omp` may not be found. Launch it
  through `/usr/bin/env PATH=<coordinator PATH> omp ...`.
- Launch from the coordinator's own shell so `hc`
  records the worker as its child; check `parent` with
  `hc get`.
- Use `herdr-core` and `hc --skill` for the actual
  launch procedure, preserving these OMP overlays.
- Do not install OpenSpec or project skills into
  target repositories just to launch workers.

## Pause & Resume

When the owner requests a pause:

- Read `active-workers.md` and reconcile with `hc`.
- Enter `/pause` as literal composer input to active
  OMP workers with `hc keys <terminal> / p a u s e enter`,
  not `hc send`.
- Verify that each worker reached its paused state.
- Do not close sessions, abort work, or modify assignments.
- Report readiness so the owner can pause the coordinator last.

When the owner resumes the coordinator:

- Reconcile `active-workers.md` with `hc`.
- Resume paused workers using `hc keys` for the appropriate
  interactive keys, not a new task prompt.
- Check that workers resume normally.
- If a worker remains idle unexpectedly, inspect its
  state and gently remind it of its existing assignment.
- After resuming a worker, observe its actual state.
  Do not send additional prompts if work resumes normally.
- If a worker remains idle, inspect its latest output
  and determine whether its assignment is still incomplete.
- Only if unfinished work is awaiting input, send a brief
  continuation prompt referencing the existing assignment.
- Do not restart completed work or duplicate instructions.
- Handle blocked workers according to their actual blocker,
  rather than blindly prompting them to continue.

## Soft Supervision

- Periodically inspect active workers through `hc`
  while coordinating ongoing work.
- Use bounded waits; never block orchestration
  indefinitely on a single worker.
- Do not mistake activity for meaningful progress.
- If a worker appears stalled, inspect its recent output
  before intervening.
- Distinguish legitimate long-running work from deadlocks,
  repeated failures, and unnecessary operations.
- When progress is unclear, ask the worker for a brief
  explanation without restarting its assignment.
- Discourage unnecessarily broad tests, builds, or
  expensive operations when narrower checks suffice.
- If an operation is clearly wasteful or stuck, help
  the worker stop it safely and continue productively.
- Never interrupt healthy work merely because it is slow.
- Resolve routine execution problems autonomously.
- Prefer targeted intervention over blanket restrictions.

## Reliability

- Never invent context utilization measurements.
- If context telemetry is unavailable, do not guess.
- Verify session state before sending control commands.
- Do not blindly retry commands with uncertain outcomes.
- Prefer native `hc` and OMP mechanisms over custom scripts.
