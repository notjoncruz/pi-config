---
name: nestjs-conventions
description: NestJS conventions for modules, routes, configuration, Prisma, and BullMQ. Use for every change in a NestJS repository, including tests, infrastructure, and supporting code.
---

# NestJS conventions

Apply every rule relevant to the changed area:

- Break dependency cycles by reshaping module ownership. Keep the module graph free of `forwardRef`.
- Use barrel exports for external consumers. Files inside a barrel directory use relative imports.
- Protect routes with the global authentication guard. Apply `@Public()` and variants only to individual routes.
- Give defaulted environment fields initializers; reserve `declare` for externally required values.
- Inject `ConfigService<EnvironmentVariables, true>` so configuration stays compile-checked.
- Parse boolean query parameters with an explicit transform for `"true"` and `"false"`.
- Where the repository documents public service methods, use one concise sentence with multiline `@param` and `@returns` tags.
- Use Prisma-generated enum members in queries, fixtures, comparisons, and assertions.
- Generate migrations with the project CLI. Use its create-only workflow before adjusting generated SQL.
- Keep BullMQ payloads ID-based and fetch current records during processing.
- Log every consumer path at `info` or above: missing, disabled, or stale records warn and return; transient dependency failures throw; successful work logs info.
- Use debug for development-only operational detail and error for alertable failures.

Completion requires the implementation and verification to satisfy every applicable rule.
