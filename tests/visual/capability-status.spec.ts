// Playwright-Test: G1 START-SCREEN — Capability-Status-Legacy-Pfad (REDUZIERT)
// G1-C aktualisierte diesen G0-Test auf G1-Realität. G1-E entfernte die 4 Duplikat-Tests
// (initialer Render, btn-new-game Klick, btn-army-builder Klick, Keyboard Enter), die
// identisch mit start-screen.spec.ts sind (C10: keine Duplikate).
// T5 (Keyboard Space) wurde nach start-screen.spec.ts migriert.
// Alle START-SCREEN-Interaktionstests sind in start-screen.spec.ts konsolidiert
// (INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests #1–#5).
// Der Foundation-Fallback-Test (VIEW_CAPABILITY_STATUS) war ein reiner toBeVisible-Check,
// der start-screen.spec.ts T1 dupliziert hätte (C2: keine reinen toBeVisible-Tests) —
// daher 0 Tests in dieser Datei. Playwright skippt sie (0 Tests = kein Fail).
// @source SPEC_BRIEF_G1.md §G1-C | INTERACTION_BRIEF_G1.md §Erforderliche Interaktions-Tests
