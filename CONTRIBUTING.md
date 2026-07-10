# Contributing to Rocky Kashmir

Thank you for your interest in contributing to Rocky Kashmir!

## Branching Strategy
We follow a strict branching model:
- `main`: Production-ready code only.
- `develop`: Integration branch for new features.
- `feature/*`: For new features (branch off `develop`).
- `release/*`: For release preparation (branch off `develop`).
- `hotfix/*`: For critical production fixes (branch off `main`).

## Code Standards
- Ensure all code passes `npm run lint`.
- Ensure all code builds successfully with `npm run build`.
- Commit messages must follow Conventional Commits (enforced by Commitlint).

## Pull Requests
- All Pull Requests must use the provided PR template.
- PRs must pass all CI checks before merging.
- Request reviews from the core team.
