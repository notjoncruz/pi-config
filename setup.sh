#!/usr/bin/env bash
set -euo pipefail

matt_skills=(
  codebase-design
  code-review
  diagnosing-bugs
  domain-modeling
  grill-with-docs
  implement
  improve-codebase-architecture
  prototype
  research
  setup-matt-pocock-skills
  tdd
  to-spec
  to-tickets
  triage
  grilling
  grill-me
  handoff
  writing-great-skills
)

pi install npm:@tintinweb/pi-subagents@0.14.0
npx --yes skills add mattpocock/skills --global --agent pi --yes --skill "${matt_skills[@]}"
pi install git:github.com/notjoncruz/pi-config

echo "Pi configuration installed."
