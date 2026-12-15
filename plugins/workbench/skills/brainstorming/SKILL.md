---
name: brainstorming
description: Use when designing a feature or refactor, making architectural decisions, or exploring ideas with questions the codebase can't answer. Not for confirmed small fixes or settled designs.
---

# Brainstorming Ideas Into Designs

Resolve choices that affect the outcome before dependent work. Preserve
settled decisions and approvals. Continue independent work.

## Three paths

Name the path before asking questions so the user can redirect it.

- **Spike**: for a feasibility question, state the question and cheapest
  reliable probe in two or three sentences. Resolve gaps in scope, investigate
  and recommend. Label experimental work throwaway. No design document.
- **Bounded**: for a small change or project with settled interfaces, inspect
  the actual constraints. Present the inferred goal, proposed change, affected
  files and test together in chat. Ask only about unsettled choices that
  would change the result. No design document.
- **Architectural**: projects or subsystems with substantial unresolved structure, changes that restructure how
  components fit together or alter interfaces others depend on. The full process
  below: questions, approaches, sectioned design, a written design, self-review.

**Reassess the path from evidence.** Increase or reduce the process when the
actual scope warrants it. Explain a material change in classification; uncertainty
is a reason to inspect the relevant boundary, not automatically choose the heaviest path.

## Architecture choices before the workset

During exploration, when an unresolved choice concerns module ownership,
interfaces, seam placement, state, dependencies, or extraction, load the sibling
`workbench:codebase-design` skill before comparing approaches or defining
dependent work. Use plain `codebase-design` on hosts without plugin prefixes;
prefer the Workbench copy when another plugin ships the same name. This applies
to bounded work too; loading the reference does not upgrade the path.

Trace the affected callers and current owner, and read relevant existing
decisions before choosing a shape. Apply the design principles to that evidence.
Carry the selected interface and ownership, invariants and compatibility
constraints, explicit exclusions, and intended consumer verification into the
existing design or workset. A bounded task can capture these in a few sentences.
An already settled choice remains valid until new evidence challenges it.

The implementation and review receive those decisions with the accepted scope.
A new failure path or violated constraint can reopen the affected choice;
another preferred architecture alone does not expand the workset. This hook
loads design guidance, not the user-invoked architecture survey or grilling.

## Where this sits in the workbench flow

- Skip confirmed small fixes and settled designs. Reuse accepted audit
  findings. For new ideas, check the code first and leave questions about
  intent, priorities, taste or missing constraints to the user.
- **Resolve the route under existing authorization:** **direct** implements from
  session context; **plan** uses the user's planning mechanism (plugin/repo skill,
  repository convention, or harness plan mode). Follow an already chosen
  route. Otherwise recommend the fit and ask if the choice materially changes
  delivery, cost, or ownership; a routine direct implementation needs no new gate.
- **A spike is the exception**: its terminal state is a reported recommendation,
  not a route pick. There is nothing to route until the user turns the answer
  into work, and that is a fresh pass through this skill.

## Red flags

| Thought | Reality |
|---------|---------|
| "This is too simple to need a design" | Settle any missing behavior or interface choice in a short design; an already settled design can proceed. |
| "I'll call it bounded and skip the write-up" | Justify the scope from actual interfaces and constraints; do not use a label to evade unresolved design. |
| "It's bounded and the design is obvious: I'll start while they read it" | Pause work that depends on an unanswered design decision. Existing settled authorization permits progress. |
| "I understand this kind of app, so it's bounded" | Assess its actual dependencies and choices; familiarity or a new repository alone does not establish complexity. |
| "The spike works, so I'll keep the code" | A spike's output is an answer. Keeping the code is a new request: classify it. |
| "It grew, but I'm almost done: no need to re-classify" | Hidden complexity upgrades the path mid-task. Stop and say so. |
| "They approved the spike, so the follow-up is approved too" | Each task gets its own classification and its own approval. |

## Process

Use the path above. The expanded design steps apply to architectural work.

```dot
digraph brainstorming {
    "Classify: spike / bounded / architectural" [shape=diamond];
    "Present question + probe" [shape=box];
    "Investigate; report recommendation" [shape=doublecircle];
    "Present short design in chat" [shape=box];
    "Explore project context" [shape=box];
    "Ask clarifying questions" [shape=box];
    "Propose approaches" [shape=box];
    "Present design sections" [shape=box];
    "Material choices approved?" [shape=diamond];
    "Write design doc (if repo keeps specs)" [shape=box];
    "Design self-review\n(fix inline)" [shape=box];
    "Further material review needed?" [shape=diamond];
    "Follow authorized route\nask only for a missing choice" [shape=doublecircle];

    "Classify: spike / bounded / architectural" -> "Present question + probe" [label="spike"];
    "Classify: spike / bounded / architectural" -> "Present short design in chat" [label="bounded"];
    "Classify: spike / bounded / architectural" -> "Explore project context" [label="architectural"];
    "Present question + probe" -> "Investigate; report recommendation" [label="approved"];
    "Present short design in chat" -> "Follow authorized route\nask only for a missing choice" [label="approved"];
    "Explore project context" -> "Ask clarifying questions";
    "Ask clarifying questions" -> "Propose approaches";
    "Propose approaches" -> "Present design sections";
    "Present design sections" -> "Material choices approved?";
    "Material choices approved?" -> "Present design sections" [label="no, revise"];
    "Material choices approved?" -> "Write design doc (if repo keeps specs)" [label="yes"];
    "Write design doc (if repo keeps specs)" -> "Design self-review\n(fix inline)";
    "Design self-review\n(fix inline)" -> "Further material review needed?";
    "Further material review needed?" -> "Write design doc (if repo keeps specs)" [label="changes requested"];
    "Further material review needed?" -> "Follow authorized route\nask only for a missing choice" [label="approved"];
}
```

**Understanding the idea:**

- Check out the current project state first (files, docs, recent commits)
- Before asking detailed questions, assess scope: if the request describes
  multiple independent subsystems (e.g., "build a platform with chat, file
  storage, billing, and analytics"), flag this immediately. Don't spend
  questions refining details of a project that needs to be decomposed first.
- If the project is too large for a single design, help the user decompose into
  sub-projects: what are the independent pieces, how do they relate, what order
  should they be built? Then brainstorm the first sub-project through the
  normal flow. Each sub-project gets its own design → route → implementation
  cycle.
- **Batch independent questions** in one message. Ask sequentially when a
  later question depends on an earlier answer. Answer from the codebase what
  it can establish; spend the user's attention on missing decisions.
- If the purpose is unclear and changes the design, ask an open question in
  the user's own terms, without options. Batch independent choices with it
  in plain text, giving trade-offs and a recommendation, then wait. When
  purpose is settled use the structured prompt for any remaining choices.
- Say why you are asking: what the answer would change about what gets built.
- Focus on understanding: purpose, constraints, success criteria

**Exploring approaches:**

- Come up with several real alternatives and drop the weak ones, including
  any that work against why the user wants it and any the existing work rules
  out. Propose the two or three that remain, with trade-offs. When there is
  one sensible way, say so and say why the others do not fit.
- Lead with the recommended option and explain why.
- YAGNI ruthlessly: remove unnecessary features from every approach and design

**Presenting the design:**

- Once you believe you understand what you're building, present the design
- Scale each section to its complexity: a few sentences if straightforward, up
  to 200-300 words if nuanced
- Present related sections together for coherent review; check separately only when later design depends on that answer
- Cover: architecture, components, data flow, error handling, testing
- Be ready to go back and clarify if something doesn't make sense

**Design for isolation and clarity:**

- Use the loaded `codebase-design` principles for unresolved structural choices.
  Judge the complexity callers must understand and where changes concentrate;
  smaller files or more modules alone do not establish a better design.
- For each module, explain its responsibility, how callers use it, what it
  depends on, and how its contract is verified through its interface.

**Working in existing codebases:**

- Explore the current structure before proposing changes. Follow existing
  patterns.
- Where existing code has problems that affect the work (e.g., a file that's
  grown too large, unclear boundaries, tangled responsibilities), include
  targeted improvements as part of the design: the way a good developer
  improves code they're working in.
- Don't propose unrelated refactoring. Stay focused on what serves the current
  goal.

## After the Design

This section is the **architectural** path. Bounded work has no written design
to document, self-review, or re-approve; it goes from the in-chat design's
approval straight to the route gate at the end.

**Documentation:** the written design is **disposable working material**: save
it under `.workbench/<work_scope>/` (or `.tmp/workbench/<work_scope>/`), where
it endures only for the duration of the work. It becomes a durable, committed
doc only when the user explicitly asks, or when the repo has an established
design-doc convention (then write it where that convention says). Never quietly
promote it.

**Design self-review**: look at the written design with fresh eyes:

1. **Placeholder scan:** any "TBD", "TODO", incomplete sections, or vague
   requirements? Fix them.
2. **Internal consistency:** do any sections contradict each other? Does the
   architecture match the feature descriptions?
3. **Scope check:** is this focused enough for a single route, or does it need
   decomposition?
4. **Ambiguity check:** could any requirement be interpreted two different
   ways? If so, pick one and make it explicit.

Fix any issues inline. No need to re-review: just fix and move on.

**User review:** ask about unresolved material choices before dependent work.
If the user requests changes, apply them and repeat the affected self-review.
Do not re-request approval of an unchanged design already authorized.

**Then follow the authorized route.** When a route decision is still needed,
present the two routes with a one-line recommendation and let the user pick. Ask with a
structured question tool (`AskUserQuestion` or the host's equivalent) when one
is available: user-facing labels, not skill names: **Direct**, **Plan**,
each with a one-line description, the recommended route
first and marked "(Recommended)". Otherwise present the same options as a
numbered list and wait for that needed pick. Once design and route are settled,
continue the implementation already requested.
