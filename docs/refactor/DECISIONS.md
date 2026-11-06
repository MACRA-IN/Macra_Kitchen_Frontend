# Refactoring Decisions Log

All architectural and refactoring decisions taken autonomously follow safe defaults and are logged here.

| Decision ID | Area     | Context                               | Safe Default Taken                                                          | Rationale                                                                                                                                                     |
| :---------- | :------- | :------------------------------------ | :-------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DEC-001`   | Pre-work | Timezone Date Formatting in Snapshots | Pinned `en-IN` locale and `Asia/Kolkata` timezone in `tests/setup.js`       | Prevents flaky snapshot failures across developer machines and UTC CI runners without modifying application code in `src/`.                                   |
| `DEC-002`   | Pre-work | Unknown `activeModuleId` behavior     | Confirmed and pinned fallback to `navigationModules[0]` (`DashboardScreen`) | `AppShell.js` matches `activeModuleId` against `navigationModules`. When unmatched, it falls back to `navigationModules[0]` both in render and via an effect. |
| `DEC-003`   | Linting  | Lint max-warnings ratchet             | Pinned `--max-warnings 375` in `package.json`                               | Guarantees warnings can only decrease during refactoring; auto-fixing `react-hooks/exhaustive-deps` is disabled to protect state loops.                       |
