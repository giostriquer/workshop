---
name: grilling
description: Use when the user asks for a decision interview in plain language, invokes grilling directly, or another skill hands off a decision tree. A factual question or architecture survey alone does not start an interview.
---

# Grilling

`grill-me` delegates an explicit interview here. Run one interview. For an
architecture survey, wait for the user to choose a candidate first.

Map the decisions and their dependencies. Each round, ask all questions whose
prerequisites are settled (the **frontier**). Number them, recommend an answer
to each, and wait for replies.

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

For a yes/no decision, word the question so "yes" accepts the recommended
answer. Keep genuine multi-option decisions as explicit choices with the
recommendation identified; do not force them into yes/no questions.

Recompute the frontier after each round. Look up facts yourself, using a
helper where available and authorized. While it runs, ask independent
questions. Leave decisions to the user and defer dependent questions.

Start each new independent fact-finding helper with fresh context (Codex
`fork_turns: "none"`, or the host equivalent when available). Pass the factual
question, relevant source paths, settled constraints and evidence needed, without
the parent's exploratory conversation or preferred answer. Keep current model
routing. Continue the same helper for related follow-ups. The helper reports
facts and gaps; it does not decide the user's open questions.

The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.
