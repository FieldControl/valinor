#!/bin/bash
cd /Users/joaopedrosalles/Documents/Projetos/valinor

git add -A

git commit -m "fix: resolve dependency conflicts and downgrade Angular to LTS stable version

- Downgrade Angular from 21.1.4 (RC) to 18.2.x LTS (stable, supported until 2026)
- Adjust TypeScript from 5.9.3 to 5.4.5 for compatibility with Angular 18
- Downgrade Cypress from 15.10.0 to 15.0.0 for webpack-dev-server peer dependency
- Downgrade Jest from 30.0.0 (beta) to 29.7.0 (stable)
- Add rxjs@7.8.2 as explicit dependency in frontend to resolve monorepo symlink issues
- Update root package.json dependencies for consistency
- Add critical version locking documentation to IMPLEMENTATION_PLAN.md

BREAKING CHANGES:
- Angular 21+ is removed due to instability with Cypress and TypeScript toolchain
- Do not update Angular without comprehensive testing of build/test/serve commands

TESTS:
✅ Backend tests: 7/7 suites, 82 tests passing
✅ Frontend build: compiles without errors
✅ npm ls: no dependency conflicts detected"

echo "Commit concluído!"
git log --oneline -1
