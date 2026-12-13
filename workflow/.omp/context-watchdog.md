Context watchdog: the coordinator's context has passed the watchdog threshold. This is a reminder to plan a context rollover, not an alarm.

Do it deliberately, by the standard flow in the `session-management` skill, "Coordinator Context" and "After Handoff or Restart": choose a clean stopping point, bring durable state up to date, write the notebook, then roll over. After the rollover, re-read the required files the project names before doing anything else, then continue.

Deliberately means stopping to think before the rollover. The next session starts with nothing but the files and the notebook, so ask yourself:
- What am I working on right now, and why? Could the next session tell from the notebook and the files alone?
- Which files, specs, designs, reports, briefs and decisions belong to this work? Are they all up to date, and does the notebook point to them, and do they point to each other?
- What did I forget to update? What would the next session need that exists only in this context: an owner instruction, a promise to a worker, a half-made decision, a check still owed?
- Without what could the next session not work at all?

Fix every gap before rolling over. Do not rush it: a careful rollover at the next clean stopping point is better than a fast one in the middle of a step.
