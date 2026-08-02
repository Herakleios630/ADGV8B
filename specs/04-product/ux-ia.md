# UX Information Architecture — Spec

> @specId: ux-ia
> @source: docs/V3/product/UX_INFORMATION_ARCHITECTURE.md
> @status: V5
> @purpose: Defines the complete panel layout, information hierarchy, inspector panel contents, and diagnostic bar specifications for the Art de la Guerre BATTLE screen.

@cross-refs: screen-flows.md, board-interaction.md

---

## §1 Panel Layout (BATTLE Screen)

```
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9500;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9500;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
&#9474; LEFT PANEL  &#9474;    BATTLEFIELD    &#9474; RIGHT PANEL&#9474;
&#9474; (350px)     &#9474;    (flex)         &#9474; (300px)    &#9474;
&#9474;             &#9474;                   &#9474;            &#9474;
&#9474; Phase-Name  &#9474;  4-Layer Canvas   &#9474; Selected:  &#9474;
&#9474; CP: 3       &#9474;  - Background     &#9474;  Unit ID   &#9474;
&#9474; Corps: &#9660;    &#9474;  - Terrain        &#9474;  Category  &#9474;
&#9474; [Roll CP]   &#9474;  - Units          &#9474;  Cohesion  &#9474;
&#9474;             &#9474;  - Overlays       &#9474;  Orders 1/3&#9474;
&#9474; Orders:     &#9474;                   &#9474;  In Range &#10003;&#9474;
&#9474; [Adv][Sli]  &#9474;                   &#9474;  ZOC: E,F  &#9474;
&#9474; [Whl][Chg]  &#9474;                   &#9474;            &#9474;
&#9474; [Rally]     &#9474;                   &#9474;  MTE: E &#8594;  &#9474;
&#9474;             &#9474;                   &#9474;            &#9474;
&#9474; [Commit]    &#9474;                   &#9474;            &#9474;
&#9474; [Reset]     &#9474;                   &#9474;            &#9474;
&#9500;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9524;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9524;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9484;
&#9474; BOTTOM BAR (32px): Diagnostics / Rule Explanation &#9474;
&#9492;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9496;
```

### §1.1 Panel Dimensions

| Panel | Width |
|-------|-------|
| Left Panel | 350px |
| Battlefield (Canvas) | flex (remaining) |
| Right Panel | 300px |
| Bottom Bar | 32px height |

## §2 Information Hierarchy

| Priority | Region | Content |
|----------|--------|---------|
| 1 | **Top Bar** | Turn, Phase, Player (always visible) |
| 2 | **Left Panel** | Phase-specific ACTIONS (Orders, CP, Corps) |
| 3 | **Right Panel** | CONTEXT INFO (selected unit, no actions) |
| 4 | **Bottom Bar** | DIAGNOSTICS (last message, rule explanation) |
| 5 | **Canvas** | VISUAL state (units, terrain, overlays) |

## §3 Inspector (Right Panel Content)

| Element | Source |
|---------|--------|
| Unit-ID + Category | GameState |
| Cohesion: &#9679;&#9679;&#9675;&#9675; (2/4) | GameState |
| Orders This Turn: 2/3 | GameState |
| In Command Range: &#10003; / &#10007; | Command-Range-Check |
| ZOC Status: E, F | ZOC-Detection |
| MTE: E (Most Threatening) | MTE-Solver |
| CP Cost Preview: 2 CP | Order-Cost-Calculator |

## §4 Diagnostics (Bottom Bar)

| Property | Value |
|----------|-------|
| Content | Last message + rule reference |
| Color coding | Red = error/blocked, Yellow = warning, Green = success |
| Example | `"Slide blocked: unit is in enemy ZOC (zoc.md §3.2)"` |

---

> **Design Notes (from original):** The information hierarchy separates actions (Left Panel) from context (Right Panel) and diagnostics (Bottom Bar). The Canvas is the lowest priority in the info hierarchy — it shows visual state, but action and context info are surfaced in fixed panels. Panel widths (350px, 300px, 32px) are initial fixed values.
