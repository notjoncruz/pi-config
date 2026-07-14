---
name: typescript-conventions
description: TypeScript conventions for inference-first, assertion-free type safety. Use for every TypeScript source or test change.
---

# TypeScript conventions

- Let the compiler infer local variables, callbacks, and implementation-local return types. Add a return type when it defines a public contract, supports an overload or recursion, prevents interface drift, or follows repository convention.
- Derive types from source values and existing APIs with `typeof`, indexed access, utility types, mapped types, and dependency-provided types. Keep one source of truth.
- Write no type assertions: no `value as Type`, `as const`, angle-bracket or double assertions, non-null `!`, or unverified diagnostic suppression.
- Write no explicit `any`. Receive untrusted or untyped values as `unknown`, then narrow or validate them before use.
- Prefer control-flow narrowing, discriminated unions, exhaustive checks, explicit annotations, `satisfies`, and runtime parsers. Keep compiler and lint strictness intact.
- Validate external data once at ingress against the operation's real contract. Use direct checks for a small one-off shape and the repository's schema or parser for a complex or reused contract.
- Avoid generic predicates such as `isRecord`. Inline small object checks; extract a parser or guard only when it validates a complete domain contract or owns reusable boundary policy.
- Use dependency-provided generics when they bind a library contract to an application type. Author a generic only when it preserves a real caller-visible type relationship. Prefer a concrete domain type, the constraint, or `unknown` otherwise.
- Repair or augment incorrect dependency declarations, upgrade the dependency, or surface the incompatibility rather than escaping the type system.
- Build mapped arrays from iterables with `Array.from(iterable, mapFn)`. Use `[...iterable]` for an untransformed copy.
- Express conditional behavior with explicit control flow rather than computed method dispatch.
