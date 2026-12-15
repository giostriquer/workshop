---
name: systematic-debugging
description: Use for an unresolved failure requiring sustained investigation, such as intermittent behavior, unclear cross-component causes, or unsuccessful fixes, or when explicitly requested. Skip expected TDD RED, obvious localized fixes, and incidental out-of-scope bugs.
---

# Systematic Debugging

**No root-cause claim without investigation evidence.** Apply the phases
when inspection leaves a failure unexplained, it is intermittent, spans components
or resists a supported fix, or the user requests this investigation.
An authorized temporary mitigation may come first. Label it and keep the
diagnosis open.

Handle expected TDD RED, obvious supported fixes and incidental unrelated
bugs in their ordinary workflow. Escalate if verification contradicts a
direct fix. Urgency alone changes neither rule.

## The Four Phases

You MUST complete each phase before proceeding to the next.

### Phase 1: Root Cause Investigation

**Before choosing a causal repair in this investigation** (an explicitly authorized temporary mitigation remains the labeled exception):

1. **Read Error Messages Carefully**
   - Don't skip past errors or warnings
   - They often contain the exact solution
   - Read stack traces completely
   - Note line numbers, file paths, error codes

2. **Reproduce Consistently**
   - Can you trigger it reliably?
   - What are the exact steps?
   - Does it happen every time?
   - If not reproducible → gather more data, don't guess

3. **Check Recent Changes**
   - What changed that could cause this?
   - Git diff, recent commits
   - New dependencies, config changes
   - Environmental differences

4. **Gather Evidence in Multi-Component Systems**

   **WHEN system has multiple components (CI → build → signing, API → service → database):**

   **When existing evidence cannot locate the failure, add targeted instrumentation:**
   ```
   For each implicated boundary needed to locate the failure:
     - Record selected redacted input fields, types, sizes, or presence
     - Record the relevant output/state transition without secret values
     - Verify environment/config propagation
     - Check state at each layer

   Run once to gather evidence showing WHERE it breaks
   THEN analyze evidence to identify failing component
   THEN investigate that specific component
   ```

   Do not dump whole environments, secrets, or request bodies. Remove temporary
   diagnostics after verification. The commands below illustrate a macOS signing
   pipeline; use the actual repository tools and redact identifying output.

   **Example (multi-layer system):**
   ```bash
   # Layer 1: Workflow
   echo "=== Secrets available in workflow: ==="
   if [ -n "${IDENTITY:-}" ]; then echo 'IDENTITY: SET'; else echo 'IDENTITY: UNSET'; fi

   # Layer 2: Build script
   echo "=== Env vars in build script: ==="
   if [ -n "${IDENTITY:-}" ]; then echo 'IDENTITY: SET'; else echo 'IDENTITY: UNSET'; fi

   # Layer 3: Signing script
   echo "=== Keychain state: ==="
   security list-keychains
   security find-identity -v

   # Layer 4: Actual signing
   codesign --sign "$IDENTITY" --verbose=4 "$APP"
   ```

   **This reveals:** Which layer fails (secrets → workflow ✓, workflow → build ✗)

5. **Trace Data Flow**

   **WHEN error is deep in call stack:**

   See `root-cause-tracing.md` in this directory for the complete backward tracing technique.

   **Quick version:**
   - Where does bad value originate?
   - What called this with bad value?
   - Keep tracing up until you find the source
   - Fix at source, not at symptom

### Phase 2: Pattern Analysis

**Find the pattern before fixing:**

1. **Find Working Examples**
   - Locate similar working code in same codebase
   - What works that's similar to what's broken?

2. **Compare Against References**
   - If implementing pattern, read reference implementation COMPLETELY
   - Don't skim - read every line
   - Understand the pattern fully before applying

3. **Identify Differences**
   - What's different between working and broken?
   - List every difference, however small
   - Don't assume "that can't matter"

4. **Understand Dependencies**
   - What other components does this need?
   - What settings, config, environment?
   - What assumptions does it make?

### Phase 3: Hypothesis and Testing

**Scientific method:**

1. **Form Single Hypothesis**
   - State clearly: "I think X is the root cause because Y"
   - Write it down
   - Be specific, not vague

2. **Test Minimally**
   - Make the SMALLEST possible change to test hypothesis
   - One variable at a time
   - Don't fix multiple things at once

3. **Verify Before Continuing**
   - Did it work? Yes → Phase 4
   - Didn't work? Form NEW hypothesis
   - DON'T add more fixes on top

4. **When You Don't Know**
   - Say "I don't understand X"
   - Don't pretend to know
   - Ask for help
   - Research more

### Phase 4: Implementation

**Fix the root cause, not the symptom:**

1. **Create Failing Test Case**
   - Simplest possible reproduction
   - Automated test if possible
   - One-off test script if no framework
   - MUST have before fixing
   - Use the `test-driven-development` skill for writing proper failing tests

2. **Implement Single Fix**
   - Address the root cause identified
   - ONE change at a time
   - No "while I'm here" improvements
   - No bundled refactoring

3. **Verify Fix**
   - Test passes now?
   - No other tests broken?
   - Issue actually resolved?
   - Use the `verification-before-completion` skill before claiming success

4. **If the fix fails**, compare the result with the hypothesis. Return to
   Phase 1 when it fails. When attempts share a premise, test something
   that could disprove it before another repair. For example, trace whether
   the event ever arrives before increasing a timeout again. Recheck the
   environment and observation method. Continue only with new evidence.
   Follow step 5 when the evidence points to coupling or a broken boundary.

5. **If Evidence Implicates Architecture: Question It**

   **Pattern indicating architectural problem:**
   - Each fix reveals new shared state/coupling/problem in different place
   - Fixes require "massive refactoring" to implement
   - Each fix creates new symptoms elsewhere

   **STOP and question fundamentals:**
   - Is this pattern fundamentally sound?
   - Are we "sticking with it through sheer inertia"?
   - Should we refactor architecture vs. continue fixing symptoms?

   Discuss an architectural change when it needs a new scope or product decision.
   A count of failed attempts alone does not establish a wrong architecture.

## When to return to Phase 1

| Warning | Next check |
|---|---|
| “Probably X”, “just try it”, or another attempt without new evidence | Trace the symptom to its source. Test one hypothesis at a time. |
| Several fixes at once, skipping the test or adapting a half-read reference | Isolate the change, read the full pattern and establish a failing case. |
| A temporary workaround is being called a fix | Separate mitigation from the evidence needed to diagnose the cause. |
| Each fix creates another problem elsewhere | Trace the shared boundary and consider Phase 4, step 5. |
| “Is that happening?”, “Will it show us?”, “Stop guessing” or “We're stuck” | Recheck the premise, observation method and alternatives before proceeding. |

## Quick Reference

| Phase | Key Activities | Success Criteria |
|-------|---------------|------------------|
| **1. Root Cause** | Read errors, reproduce, check changes, gather evidence | Understand WHAT and WHY |
| **2. Pattern** | Find working examples, compare | Identify differences |
| **3. Hypothesis** | Form theory, test minimally | Confirmed or new hypothesis |
| **4. Implementation** | Create test, fix, verify | Bug resolved, tests pass |

## When Process Reveals "No Root Cause"

For a demonstrated external, timing or environmental cause, record the
evidence and apply appropriate handling and diagnostics within scope. If the
cause remains unknown, state what was tested, the gap and the next useful
observation. Never present a timeout increase as proof of the cause.

## Supporting Techniques

These techniques are part of systematic debugging and available in this directory:

- **`root-cause-tracing.md`** - Trace bugs backward through call stack to find original trigger
- **`defense-in-depth.md`** - Add validation at multiple layers after finding root cause
- **`condition-based-waiting.md`** - Replace arbitrary timeouts with condition polling
