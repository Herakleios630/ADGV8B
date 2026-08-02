# Geometry — Spec
> @specId: geometry
> @source: 300DPI Z.565-601
> @confidence: extracted-from-300dpi
> @errata: none
> @cross-refs: charge.md §target-selection, melee.md §contact-classification, shooting.md §target-priority, zoc.md §threat-detection, conformation.md §contact
> @spec-version: 2.0
> @replaces: data/specs/geometry.md

---

## §orientation — Unit Orientation
> @source: 300DPI Z.565-568
> @errata: none

Each unit has an orientation that defines a front (or front edge), a rear and two flanks. By convention, in all of the diagrams in these rules, the unit's front is indicated by a small triangle on its base.

---

## §on-the-flank — On the Flank
> @source: 300DPI Z.574-577
> @errata: none

A unit is on the flank of an enemy if it has at least part of its base in the flank or rear area and no part in the area directly in front of the enemy.

@cross-ref: charge.md §flank-charge — A charging unit on the flank triggers flank charge procedures.
@cross-ref: melee.md §flank-rear-effects — Flank contact provides combat advantage in melee.
@cross-ref: conformation.md §contact — Conformation distinguishes flank vs frontal contact.

---

## §on-the-rear — On the Rear
> @source: 300DPI Z.580-583
> @errata: none

A unit is on the rear of an enemy if it has at least part of its base in the enemy's rear areas.

@cross-ref: charge.md §rear-charge — A charging unit on the rear triggers rear charge procedures.
@cross-ref: melee.md §flank-rear-effects — Rear contact provides maximum combat advantage in melee.

---

## §directly-in-front — Directly in Front
> @source: 300DPI Z.586-589
> @errata: none

An enemy unit directly in front of a unit is one whose base is situated in the zone measuring one UD wide that extends directly forward from the front edge of the player's unit. A WWg or LH unit counts its current shooting edge as its front edge for shooting purposes only.

@cross-ref: zoc.md §threat-detection — ZOC is projected into the zone directly in front.
@cross-ref: shooting.md §target-priority — Shooting target selection uses directly-in-front determination.
@cross-ref: charge.md §target-selection — Charge target must be within the directly-in-front zone.

---

## §most-in-front — Most in Front
> @source: 300DPI Z.592-595
> @errata: none

The enemy unit that is the most in front is the one that has the greatest part of its base situated directly in front of the player's unit.

@cross-ref: shooting.md §target-priority — The most-in-front unit has priority as shooting target.
@cross-ref: melee.md §incomplete-conformation — Most-in-front determines main unit in incomplete conformation.

---

## §nearest-unit — Nearest Unit
> @source: 300DPI Z.598-601
> @errata: none

The enemy unit that is the nearest unit is the one that has any point of its base located nearest to any point of the front edge of the player's unit.

@cross-ref: charge.md §target-selection — Nearest unit determines valid charge targets.
@cross-ref: shooting.md §target-priority — Nearest unit affects shooting target priority.
@cross-ref: zoc.md §most-threatening — Nearest unit factors into most-threatening-enemy determination.
