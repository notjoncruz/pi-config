---
name: testing-conventions
description: Automated-test conventions for focused behavior-partition Arrange-Act-Assert tests. Use for every automated-test change in any language.
---

# Automated-test conventions

- Test behavior through the module's public interface. Tests should fail for behavior changes and survive implementation-only refactors.
- Structure tests as Arrange, Act, Assert. Use names and spacing to make each phase clear rather than adding mechanical phase comments.
- Give each test one behavior partition with one representative example. Add cases only for distinct outcomes, boundaries, failure modes, security invariants, or regressions the existing test would miss.
- One behavior may need several assertions. Assert its complete observable contract without checking incidental fields or broad snapshots.
- Use exact expected semantics from a specification, fixture, worked example, or known literal rather than reproducing the production algorithm.
- Verify collaborator calls only at real seams when the module promises that outbound effect. Assert count, order, or absence only when it is contractual.
- Avoid assertions about private helpers, internal choreography, repository method selection, intermediate arguments, or incidental ordering.
- Test detailed rules at the module that owns them. Higher-level tests cover integration contracts and representative paths rather than repeating lower-level cases as weaker smoke tests.
- Remove or replace tests for intentionally deleted behavior. Do not preserve regression coverage for a feature that no longer exists.
- Keep fixtures focused. Extract test helpers only when they hide meaningful setup complexity or own reusable test-domain policy.
- Before adding a test, check whether an existing test already catches the proposed defect. Strengthen or rename it instead of adding a duplicate.
