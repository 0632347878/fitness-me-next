# Implementation planning

## Analysis

1. Read the compact task brief, repository instructions, relevant package scripts, and existing code paths.
2. Separate confirmed requirements from assumptions and open decisions. Do not invent domain behavior.
3. Trace affected boundaries and data flow. Include another repository only when it is explicitly in scope.
4. Cover API contracts, validation, state ownership, security, migrations, rollout, observability, tests, and rollback only where relevant.
5. Prefer the smallest complete design that follows existing project conventions.

## Handoff

Return a compact plan with:

- goal and scope;
- confirmed requirements and constraints;
- affected modules or files;
- ordered, independently verifiable implementation steps;
- acceptance criteria and validation gates;
- material risks, assumptions, and open decisions.

Do not edit files or include unrelated repository summaries.
