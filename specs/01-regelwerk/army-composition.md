# Army Composition — Spec
> @specId: army-composition
> @source: 300DPI Z.638-650
> @confidence: extracted-from-300dpi
> @errata: none
> @cross-refs: command-and-cp.md §army-structure, standard-200.md, phase-setup.md, sequence-of-play.md §setup.army-selection, units-and-bases.md
> @spec-version: 1.0
> @replaces: none (new spec)

---

## §structure — Army Structure
> @source: 300DPI Z.641
> @errata: none

An army is composed of three corps: centre, right wing and left wing.

---

## §allied-contingent — Allied Contingent
> @source: 300DPI Z.641
> @errata: none

One of the three corps may be an allied contingent from another army list.

---

## §corps-composition — Corps Composition
> @source: 300DPI Z.641
> @errata: none

Each corps has a commander and must include one or more units.

---

## §commander-in-chief — Commander in Chief (CiC)
> @source: 300DPI Z.641
> @errata: none

One of the commanders is designated as the commander in chief (CiC).

---

## §player-agency — Player Composition Decisions
> @source: 300DPI Z.641
> @errata: none

It is up to each player to decide the exact composition of his army, and the organisation of its corps, prior to deployment.

---

## §army-lists — Army Lists
> @source: 300DPI Z.641
> @errata: none

The second part of the rules presents army lists that specify the minimum and maximum numbers of each unit type available.

> @note: Army lists are external data (printed lists + spreadsheet). This spec defines the structural frame; the lists themselves are validated through the army-builder and roster tools.

---

## §point-costs — Unit Point Costs
> @source: 300DPI Z.644
> @errata: none

Each unit is assigned a point cost according to its type and special abilities.

> @note: Point cost table is on p.81 of the printed rules. Cost values are imported into `units-and-bases.md` and the army-builder data layer, not re-stated here.

---

## §budget — Army Budget
> @source: 300DPI Z.644
> @errata: none

A standard army is built with a budget of 200 points.

Alternative budgets are also possible: 100, 300, or 400 points.

> @note: Alternative budget formats (100/300/400) are described on p.82–83. The default format for AdG Online is standard 200 points; see `standard-200.md` for the format profile baseline.

---

## Cross-References

@cross-ref: command-and-cp.md §army-structure — Corps structure (3 corps, 1 commander each, CiC designation) is defined there in more detail including command values and CP mechanics.

@cross-ref: standard-200.md — The 200-point standard format profile defines budget hooks, commander requirements, camp requirements, and battlefield profile defaults.

@cross-ref: phase-setup.md — Deployment sequence where army composition and corps organisation are finalized before units are placed on the table.

@cross-ref: sequence-of-play.md §setup.army-selection — Army selection state (S2) in the pre-battle setup sequence where rosters are assembled.

@cross-ref: units-and-bases.md — Unit definitions and point costs; the data boundary between unit catalog facts and roster-selection facts.
