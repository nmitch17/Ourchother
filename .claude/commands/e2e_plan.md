# E2E Test Plan Generator

Generate and execute a comprehensive dev-browser skill end-to-end test plan based on the most recent implementation work.

## Instructions

You are creating and executing an E2E test plan for the feature/fix that was just implemented via the `/implement` command.

### Phase 1: Gather Context

1. **Read the Git History** to understand what was just implemented:
   ```bash
   # Get the most recent commits (from the current branch)
   git log --oneline -20

   # Get detailed diff of recent changes
   git diff HEAD~5..HEAD --stat

   # Read the full diff for context
   git diff HEAD~5..HEAD
   ```

2. **Identify the Spec File** that was implemented:
   - Check `specs/` directory for the most recently implemented spec file
   - Read the spec to understand expected behavior and acceptance criteria

3. **Review the Changed Files**:
   - Understand what components, routes, or features were added/modified
   - Note any UI components that need visual testing
   - Identify user flows that need E2E validation

### Phase 2: Setup Test Infrastructure

1. **Create E2E Tests Directory** (if it doesn't exist):
   ```bash
   mkdir -p .claude/commands/e2e_tests
   ```

2. **Create Screenshots Directory** (if it doesn't exist):
   ```bash
   mkdir -p .claude/data/screenshots
   ```

### Phase 3: Generate Test Plan Document

Create a comprehensive test plan file at `.claude/commands/e2e_tests/{feature-name}.md` with:

1. **Overview**: What feature is being tested
2. **Prerequisites**: Dev server, authentication requirements
3. **Test Sections**: Organized by user flow or component
4. **Each Test Case** should include:
   - Step-by-step instructions
   - Expected results
   - Failure indicators
5. **Technical Notes**: Related files, implementation details
6. **Screenshot Checkpoints**: Key visual states to capture

## Output

When complete, provide:

1. **Test Plan Location**: Path to the generated `.md` file in `e2e_tests/`
2. **Screenshots Location**: Path to screenshots in `.claude/data/screenshots/`
3. **Summary Table**: Pass/fail status for each test section
4. **Fixes Made**: List of any code changes required
5. **Final Status**: Overall test suite result
