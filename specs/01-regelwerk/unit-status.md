# Unit Status — Spec
> @specId: unit-status
> @source: 300DPI Z.532-562
> @confidence: extracted-from-300dpi
> @errata: none
> @cross-refs: melee.md §disorder-penalty, shooting.md §disorder-penalty, rout-and-pursuit.md §rout, rout-and-pursuit.md §rally, command-and-cp.md §rally-cost, sequence-of-play.md §phase-structure
> @spec-version: 1.0
> @replaces: none

---

## §overview — Unit Status Overview
> @source: 300DPI Z.532-536
> @errata: none

A unit is always in exactly one of the following three states:

- **Good Order**
- **Disordered**
- **Routed**

---

## §good-order — Good Order
> @source: 300DPI Z.538-541
> @errata: none

All units are in Good Order at the beginning of the battle. They are in formation, combat-ready, and have their full cohesion (from 1 to 4 points).

**Transitions:**
- Good Order → Disordered: upon losing one or more cohesion points (from shooting or melee).
- Good Order → Routed: not directly possible; a unit must pass through Disordered first (cohesion must be reduced to zero, which implies at least one step through Disordered).

---

## §disordered — Disordered
> @source: 300DPI Z.544-553
> @errata: none

After being shot at or fighting a melee, a unit may lose one or more cohesion points and find itself Disordered.

**Penalty:** A Disordered unit is penalised in melee and shooting, but this penalty is the same regardless of the number of cohesion points lost (i.e., the penalty is flat, not graduated by the number of points lost).
> @cross-ref: melee.md §disorder-penalty — Penalty applied in melee resolution.
> @cross-ref: shooting.md §disorder-penalty — Penalty applied in shooting resolution.

**Protection:** The protection of a unit is not changed if it is Disordered.

**Rallying:** A Disordered unit can regain cohesion points by rallying.
> @cross-ref: rout-and-pursuit.md §rally — Rally procedure and eligibility.
> @cross-ref: command-and-cp.md §rally-cost — CP cost for rallying.

**Markers:** Disorder is best indicated by placing a marker behind the unit, bearing the number of lost cohesion points, i.e.: 1, 2, or 3. Coloured markers or tokens can also be used with the following meaning:

| Colour | Meaning |
|--------|---------|
| Green | 1 cohesion point loss |
| Yellow | 2 cohesion points loss |
| Red | 3 cohesion points loss |
| Blue or Black | Rout |

**Transitions:**
- Disordered → Good Order: by rallying cohesion points back to full.
- Disordered → Routed: when all cohesion points are lost (cohesion = 0).

---

## §routed — Routed
> @source: 300DPI Z.556-559
> @errata: none

When a unit has lost all its cohesion points, it is Routed. It is no longer able to fight and will flee the battlefield.

**Marker:** The rout is indicated by the placement of a "rout" marker behind the unit (or a blue/black marker per the colour coding in §disordered).

**No Rally:** A Routed unit can no longer be rallied.
> @cross-ref: rout-and-pursuit.md §rout — Rout sequence and elimination timing.

**Elimination:** The Routed unit is eliminated and removed from the battlefield at the end of the current phase.
> @cross-ref: sequence-of-play.md §phase-structure — Defines phase boundaries for "end of the current phase".
