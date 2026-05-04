# Git Workflow Automator

## Overview
CLI-инструмент для автоматизации рутинных git операций с умными подсказками, автоматическим форматированием коммитов по Conventional Commits, генерацией changelog и управлением ветками.

## Goals
- Ускорить ежедневные git операции
- Обеспечить консистентность коммитов
- Автоматизировать changelog generation
- Упростить branch management
- Сделать git workflow приятным

## Target Users
- Разработчики, работающие с git ежедневно
- Команды, использующие Conventional Commits
- Проекты с активной разработкой и частыми релизами

## Success Metrics
- Время на коммит сокращено с 30 сек до 5 сек
- 100% коммитов соответствуют Conventional Commits
- Changelog генерируется автоматически
- Используется ежедневно

## Tech Stack
- **Runtime:** Node.js 18+
- **CLI Framework:** Commander.js
- **Interactive Prompts:** Inquirer.js
- **Git Operations:** simple-git
- **Styling:** Chalk
- **Config:** Cosmiconfig
- **Testing:** Jest
- **Linting:** ESLint + Prettier

## Project Structure
```
git-workflow-automator/
├── bin/
│   └── gwa.js              # CLI entry point
├── src/
│   ├── commands/
│   │   ├── commit.js       # Smart commit command
│   │   ├── branch.js       # Branch management
│   │   ├── changelog.js    # Changelog generation
│   │   └── init.js         # Project initialization
│   ├── core/
│   │   ├── git.js          # Git operations wrapper
│   │   ├── config.js       # Configuration management
│   │   └── parser.js       # Commit message parser
│   ├── utils/
│   │   ├── prompts.js      # Interactive prompts
│   │   ├── validators.js   # Input validation
│   │   └── formatters.js   # Output formatting
│   └── index.js
├── tests/
├── docs/
├── .gwarc.example          # Example config
├── package.json
└── README.md
```

## Timeline
- **Phase 1:** Core git operations + smart commit (2h)
- **Phase 2:** Branch management + naming conventions (1.5h)
- **Phase 3:** Changelog generation (1.5h)
- **Phase 4:** Config system + polish (1h)

**Total:** ~6 hours
**Target completion:** 2026-05-04 21:00 UTC
