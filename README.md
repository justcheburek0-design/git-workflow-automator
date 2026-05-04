# Git Workflow Automator (GWA)

🚀 Smart CLI tool for automating git operations with conventional commits, intelligent branch management, and automatic changelog generation.

## Features

- **Smart Commits**: Interactive conventional commit creation with validation
- **Branch Management**: Structured branch naming with prefixes (feature/, bugfix/, etc.)
- **Changelog Generation**: Automatic changelog from conventional commits
- **Breaking Changes**: First-class support for breaking change tracking
- **Customizable**: Flexible configuration via `.gwarc.json`
- **Type-Safe**: Full validation of commit messages and branch names
- **Beautiful Output**: Colored, formatted terminal output

## Installation

```bash
npm install -g git-workflow-automator
```

Or use locally in your project:

```bash
npm install --save-dev git-workflow-automator
```

## Quick Start

1. Initialize in your git repository:

```bash
gwa init
```

2. Create a smart commit:

```bash
gwa commit
```

3. Create a new branch:

```bash
gwa branch --create
```

4. Generate changelog:

```bash
gwa changelog
```

## Commands

### `gwa commit` (alias: `c`)

Create a conventional commit with interactive prompts.

**Options:**
- `-t, --type <type>` - Commit type (feat, fix, docs, etc.)
- `-s, --scope <scope>` - Commit scope
- `-m, --message <message>` - Commit message
- `-b, --breaking` - Mark as breaking change
- `--no-verify` - Skip git hooks

**Examples:**

```bash
# Interactive mode (recommended)
gwa commit

# Quick commit
gwa commit -t feat -m "add login feature"

# With scope
gwa commit -t fix -s auth -m "fix token validation"

# Breaking change
gwa commit -t feat -b -m "change API structure"
```

### `gwa branch` (alias: `b`)

Smart branch management with naming conventions.

**Options:**
- `-c, --create` - Create new branch
- `-d, --delete <name>` - Delete branch
- `-l, --list` - List all branches
- `-s, --switch <name>` - Switch to branch

**Examples:**

```bash
# Create new branch (interactive)
gwa branch --create

# List branches
gwa branch --list

# Switch branch
gwa branch --switch feature/login

# Delete branch
gwa branch --delete feature/old-feature
```

### `gwa changelog` (alias: `cl`)

Generate changelog from conventional commits.

**Options:**
- `-o, --output <file>` - Output file (default: CHANGELOG.md)
- `-f, --from <tag>` - Start from tag/commit
- `-t, --to <tag>` - End at tag/commit (default: HEAD)
- `--unreleased` - Include unreleased changes

**Examples:**

```bash
# Generate full changelog
gwa changelog

# Generate from specific tag
gwa changelog --from v1.0.0

# Generate unreleased changes
gwa changelog --unreleased
```

### `gwa status` (alias: `s`)

Enhanced git status with colored output.

```bash
gwa status
```

### `gwa init`

Initialize GWA in current repository.

**Options:**
- `-f, --force` - Overwrite existing config

```bash
gwa init
```

## Configuration

GWA looks for configuration in `.gwarc.json`, `.gwarc.js`, or `package.json` (under `gwa` key).

### Example `.gwarc.json`

```json
{
  "commit": {
    "types": [
      { "value": "feat", "name": "feat:     A new feature" },
      { "value": "fix", "name": "fix:      A bug fix" },
      { "value": "docs", "name": "docs:     Documentation only changes" },
      { "value": "style", "name": "style:    Code style changes" },
      { "value": "refactor", "name": "refactor: Code refactoring" },
      { "value": "perf", "name": "perf:     Performance improvements" },
      { "value": "test", "name": "test:     Adding or updating tests" },
      { "value": "build", "name": "build:    Build system changes" },
      { "value": "ci", "name": "ci:       CI configuration changes" },
      { "value": "chore", "name": "chore:    Other changes" }
    ],
    "scopes": ["auth", "api", "ui", "db"],
    "allowCustomScopes": true,
    "allowBreakingChanges": ["feat", "fix"]
  },
  "branch": {
    "prefixes": ["feature", "bugfix", "hotfix", "release", "chore"],
    "separator": "/",
    "allowCustomPrefix": true
  },
  "changelog": {
    "output": "CHANGELOG.md",
    "types": {
      "feat": "Features",
      "fix": "Bug Fixes",
      "perf": "Performance Improvements",
      "revert": "Reverts"
    },
    "includeTypes": ["feat", "fix", "perf", "revert"]
  }
}
```

## Conventional Commits

GWA follows the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Examples:**

```
feat(auth): add OAuth2 login
fix(api): resolve timeout issue
docs: update installation guide
feat!: change API response format
```

## Why GWA?

- **Consistency**: Enforce commit message standards across your team
- **Speed**: Reduce time spent on git operations
- **Automation**: Generate changelogs automatically
- **Quality**: Validate commits before they're created
- **Flexibility**: Customize to match your workflow

## Development

```bash
# Clone repository
git clone https://github.com/yourusername/git-workflow-automator.git
cd git-workflow-automator

# Install dependencies
npm install

# Run tests
npm test

# Run linter
npm run lint

# Format code
npm run format
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## License

MIT © JustCheburek

## Contributing

Contributions are welcome! Please read the contributing guidelines first.

## Support

- 🐛 [Report a bug](https://github.com/yourusername/git-workflow-automator/issues)
- 💡 [Request a feature](https://github.com/yourusername/git-workflow-automator/issues)
- 📖 [Documentation](https://github.com/yourusername/git-workflow-automator/wiki)

---

Made with ❤️ by [JustCheburek](https://github.com/JustCheburek)
