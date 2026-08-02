# Burst Through — Spec
> @specId: burst-through
> @source: 300DPI Z.2388-2401
> @confidence: extracted-from-300dpi
> @errata: none
> @cross-refs: charge.md, interpenetration.md, terrain-and-setup.md
> @spec-version: 1.0
> @replaces: data/specs/burst-through.md

---

## §definition — Definition
> @source: 300DPI Z.2388-2391
> @errata: none

Burst Through is a particular form of interpenetration in which a unit forces its way through friendly units that it is not normally allowed to interpenetrate.

> @note: 300DPI Z.2391 original reads "forces its way rough friendly units" — "rough" corrected to "through" (OCR artefact).

@cross-ref: interpenetration.md — Burst Through is a subtype of interpenetration with additional restrictions and consequences.

---

## §triggers — When Burst Through Occurs
> @source: 300DPI Z.2394
> @errata: none

Being burst through can happen in two situations:

1. **Uncontrolled Charge:** A unit makes an uncontrolled charge through friendly units.
2. **Flank March Arrival:** A unit flees due to the arrival of a flank march.

@cross-ref: charge.md — Uncontrolled charges are defined in the charge spec.
@cross-ref: terrain-and-setup.md — Flank march arrival and its consequences are defined in the terrain & setup spec.

---

## §direction — Direction of Movement
> @source: 300DPI Z.2395
> @errata: none

A Burst Through proceeds like an interpenetration but can be done in **any direction**, including sliding through another unit.

> @note: 300DPI Z.2395 original reads "proceeds' like an interpenetration" — stray apostrophe removed (OCR artefact).

---

## §unit-exceptions — Units That Cannot Be Burst Through
> @source: 300DPI Z.2396
> @errata: none

All units can be burst through **except**:

- Pikemen
- Elephants
- War Wagons
- The Camp

These unit types are immune to being burst through.

---

## §terrain-restrictions — Obstacles and Fortifications
> @source: 300DPI Z.2397
> @errata: none

Units **cannot** burst through if they would cross obstacles or fortifications. A Burst Through is blocked by any obstacle or fortification in the path of movement.

---

## §melee-restrictions — Melee Status Restrictions
> @source: 300DPI Z.2398
> @errata: none

A Burst Through is **not allowed** if the unit to be crossed:

- Is in melee, or
- Is providing support to a friend in melee

Units engaged in or supporting melee combat cannot be burst through.

---

## §effects — Effects on Units That Are Burst Through
> @source: 300DPI Z.2399
> @errata: none

Units that are burst through suffer the following consequences:

1. **Cohesion Loss:** Lose **one cohesion point**. This can cause them to Rout if they had only one cohesion point left.
2. **Movement Lock:** Can **no longer move** during the sequence (even if light troops).
3. **Rally Lock:** Can **no longer rally** during the sequence (even if light troops).

> @note: These consequences apply regardless of troop type — light troops are not exempt.

---

## §accumulation — Non-Accumulation of Effects
> @source: 300DPI Z.2400
> @errata: none

If a unit is burst through by several units in the same sequence, the effects **do not accumulate**. The unit loses only **one cohesion point** total, regardless of how many units burst through it.

> @note: 300DPI Z.2400 original reads "Ifa unit is burst through" — "Ifa" corrected to "If a" (OCR artefact). Trailing asterisk (*) in original removed.

---

## §adjustment — Position Adjustment
> @source: 300DPI Z.2401
> @errata: none

In a Burst Through, positions of units can be adjusted to make room in the same way as happens in interpenetrations.

@cross-ref: interpenetration.md — Position adjustment logic is shared with normal interpenetration.

---

> **Engine Invariants:**
> - Burst Through has its own consequences (−1 Cohesion, no Move, no Rally) distinct from normal interpenetration.
> - Cohesion Loss is **not cumulative** across multiple Burst Throughs in the same sequence.
> - Position Adjustment reuses the same engine logic as interpenetration.
> - Pikemen, Elephants, War Wagons, and Camp are **immune** to being burst through.
> - Obstacles and fortifications **block** Burst Through.
> - Melee-engaged or melee-supporting units **cannot** be burst through.
