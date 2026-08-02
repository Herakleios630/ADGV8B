# Screen Flows — Spec

> @specId: screen-flows
> @source: docs/V3/product/SCREEN_FLOWS.md
> @status: V5
> @purpose: Defines the complete application screen flow (START, SETUP, BATTLE), sub-screen layouts, setup sub-state descriptions, battle sub-screens, and hotseat trust model for Art de la Guerre.

@cross-refs: ux-ia.md, capability-states.md

---

## §1 App Flow

```
APP START
  &#9492;&#9472;&#9472; SCREEN: START (Main Menu)
       &#9500;&#9472;&#9472; [New Game] &#8594; SCREEN: SETUP
       &#9500;&#9472;&#9472; [Army Builder] &#8594; Army Builder (standalone)
       &#9500;&#9472;&#9472; [Load Game] &#8594; SCREEN: BATTLE (loaded)
       &#9500;&#9472;&#9472; [Replay] &#8594; Replay Viewer
       &#9500;&#9472;&#9472; [AI Match] &#8594; SCREEN: BATTLE (AI vs Player)
       &#9500;&#9472;&#9472; [Options] &#8594; Options Overlay
       &#9492;&#9472;&#9472; [Quit] &#8594; Close app
```

## §2 START Screen

```
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
&#9474;   Art de la Guerre          &#9474;
&#9474;                          &#9474;
&#9474;  [New Game]              &#9474;
&#9474;  [Army Builder]          &#9474;
&#9474;  [Load Game]             &#9474;
&#9474;  [Replay]                &#9474;
&#9474;  [AI Match]              &#9474;
&#9474;  [Options]               &#9474;
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
```

## §3 SETUP Screen (15 Sub-States)

S1-S15 proceed sequentially. Each state is gated (placeholder &#8594; playable).

| Sub-State Types | Description |
|-----------------|-------------|
| **S1-S7, S11, S14** | Dialogs/Panels (no Canvas) |
| **S8-S10, S12-S13** | Canvas interaction |
| **S15** | [Start Battle] &#8594; validates all states &#8594; BATTLE |

## §4 BATTLE Screen

```
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
&#9474; Top Bar: Turn 3 | p1 | Corps Activation   &#9474;
&#9500;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9500;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9500;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9484;
&#9474; Left     &#9474;                   &#9474; Right     &#9474;
&#9474; Panel    &#9474;   BATTLEFIELD     &#9474; Panel     &#9474;
&#9474; (Orders, &#9474;   (Canvas 4-Layer)&#9474; (Unit     &#9474;
&#9474;  CP,     &#9474;                   &#9474;  Info,    &#9474;
&#9474;  Corps)  &#9474;                   &#9474;  Stats)   &#9474;
&#9500;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9524;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9524;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9484;
&#9474; Bottom Bar: Diagnostics / Log            &#9474;
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
```

### §4.1 Battle Sub-Screens

| Sub-Screen | Description |
|------------|-------------|
| Corps Activation | Choose corps &#8594; CP Roll &#8594; Orders (Move/Charge/Rally) |
| Shooting | Both players, phasing player controls order |
| Melee | Both players, simultaneous |
| Rout + Pursuit + Victory | End-of-battle resolution |
| End of Sequence | Turn wrap-up |

## §5 Hotseat

Two players on ONE computer. **Trust-based (current version):** "Please look away" is accepted but not a security feature. No claims to protected secrets on shared screen.

| Rule | Detail |
|------|--------|
| Player-View switch at Setup S11 (Battle Plan) and S13 (Deployment) | Courtesy screen displayed |
| No passwords, no PINs, no session separation | Trust model |
| Multiplayer secrecy (real opponents) | Server-enforced via separate client sessions |

---

> **Design Notes (from original):** The screen flow defines three primary screens: START (main menu), SETUP (15 sub-states for game configuration), and BATTLE (the main gameplay canvas with panels). Hotseat is trust-based in the current version — real secrecy requires server-enforced multiplayer. Movement is an ORDER within Corps Activation, not a separate battle phase.
