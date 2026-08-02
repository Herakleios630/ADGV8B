# Terrain & Setup — Spec
> @specId: terrain-and-setup
> @source: 300DPI Z.4040-4750
> @confidence: extracted-from-300dpi
> @errata: applied to §rivers, §hills, §roads, §ambushes (deployment zone + reveal-reliable), §deployment (heavy artillery + fortification mandatory), §hesitant-corps (ambush), §flank-march (reliable)
> @cross-refs: movement.md, sequence-of-play.md, evade.md §evade-movement, zoc.md §zoc-terrain, melee.md, rout-and-pursuit.md §army-cohesion, command-and-cp.md, charge.md
> @spec-version: 2.0
> @replaces: data/specs/terrain-and-setup.md

---

## §terrain-size-and-shape — Terrain Size and Shape
> @source: 300DPI Z.4059-4065
> @errata: none

Fields, plantations and villages must be rectangular in shape. Other terrain elements are irregular in shape with rounded corners.

A valid terrain element must be able to fit inside a circle of **6 UD diameter** and it must be able to enclose a rectangle with a size of **2 UD × 3 UD**.

---

## §terrain-categories — Terrain Categories
> @source: 300DPI Z.4068-4095
> @errata: none

Terrain is classified into four types:

| Category | Movement Effect | Description |
|----------|----------------|-------------|
| **Open** | No effect | Clear, flat or gently sloping terrain. Any part of the table not covered by terrain elements is considered open terrain. |
| **Rough** | Impedes most troops except light and medium infantry | Flat or gently sloping terrain covered with brush, scrub, rocks, gullies, orchards or cultivated fields with hedges or irrigation ditches. |
| **Difficult** | Only light infantry can move without penalty | Dense woods, marshes, sand dunes, steep hills, villages. |
| **Impassable** | Cannot be crossed or occupied by any troops | Small lake, canyon. Does not block visibility or shooting or lines of command. |

---

## §visibility-and-ambush — Visibility & Ambush Basics
> @source: 300DPI Z.4098-4104
> @errata: none

All units physically present on the table are considered to be **visible and known** to the enemy. It is therefore possible to charge a unit behind a hill even though the charging unit has no line of sight to it at the beginning of its movement.

Some terrain blocks visibility, allowing troops to hide inside. An ambush marker can be placed in such terrain. An ambush marker must be entirely within the terrain that blocks visibility **or** behind the horizon line or the crest line if it is placed on a hill (see §hills).

---

## §cover-from-shooting — Cover from Shooting
> @source: 300DPI Z.4107-4115
> @errata: none

- A target unit benefits from cover if the line of sight of the shooter passes through the terrain.
- A unit, **except light infantry**, is penalised when shooting if part of its shooting edge is inside terrain that gives cover.
- A unit located just on the edge of a terrain is considered to be inside the terrain: it gains protection from cover but suffers a shooting penalty.

---

## §rivers — Rivers and Coastal Zones
> @source: 300DPI Z.4121-4149
> @errata: applied
> @errata-ref: errata.terrain.rivers, errata.terrain.bridges

### River Difficulty

The difficulty of a river is determined at the time of its placement on the table:

| 1D6 | River Difficulty |
|-----|-----------------|
| 1 | Open terrain (dried river) |
| 2–3 | Rough terrain |
| 4–5 | Difficult terrain |
| 6 | Impassable terrain (flooded river) |

### River Placement

A river must be between **1 and 2 UD wide** and must be **straight and without curves**. It always extends from one long edge (player's base edge) to the other. River elements must be placed entirely between **2 and 6 UD** of one short edge (side edge) of the table.

### River Effects

- A unit must cross a river at **right angles** relative to its course (i.e. at an angle of 90°), except if the river is dried. The only manoeuvres allowed in an undried river are **sliding and half-turn**.
- A unit cannot shoot if part of its base is located in the river unless it is a dried river.
- When a unit defends the bank of a river, it has a bonus of **+1 in combat** against units located at least partially in the river or on the bridge.

### Bridge/Ford

If a road crosses the river, a bridge or a ford is considered present at this location. A unit on a road that crosses a river is on a bridge. **It is then treated as if it were in clear terrain and has no penalty in combat or shooting.**

### Coastal Zone

A coastal zone represents the edge of a large river, lake or sea. It is always **4 UD wide** and is **completely impassable**.

> **@note (errata applied):** Original 300DPI Z.4138 stated river extends along a long edge but did not specify it must be straight. Original did not clarify that units on a bridge are in clear terrain with no combat/shooting penalty, nor that bank defense bonus applies against units on a bridge.

---

## §hills — Gentle and Steep Hills
> @source: 300DPI Z.4152-4173
> @errata: applied
> @errata-ref: errata.terrain.hills-visibility

### Hill Shape

A hill is represented by a rounded terrain piece with a **peak at its center**. Hills can also have a **crest line** passing through their peak cutting the hill lengthwise into two equal parts. Difficult hills **must** have a crest line. It is not necessary to represent the crest line but the player placing the hill should define it precisely.

### Horizon Line and Crest Line

A hill blocks visibility beyond its **crest line** and beyond its **horizon line**. The horizon line is a line that passes through the peak of the hill perpendicular to the line drawn from the centre of the observer to the peak of the hill.

If the hill has a crest line, then **zone B is also hidden** to the observer.

### Gentle Hill

A gentle hill is regarded as **open terrain**. The player can choose to add vegetation or other types of cover available in the region. Adding cover does not affect the number of available terrain pieces. A gentle hill counts as **rough terrain** if it is covered with fields, brushes or plantations. It counts as **difficult terrain** if it is covered with woods.

### Steep Hill

Steep hills are identical to gentle hills except that their steep slopes mean they are **difficult terrain** regardless of whether vegetation covers them.

### Hill Combat & Visibility Rules

- A hill gives a bonus of **+1 in combat** for units that are located **higher** than their opponent.
- A unit placed behind the horizon line or the crest line of a hill is only visible if the enemy passes **both** the horizon line and the crest line or approaches within **1 UD** of the unit.
- Units placed on a hill can, under certain conditions, shoot over units below.
- A unit, except LI, that shoots from a steep hill does so with a **penalty of −1**.

> **@note (errata applied):** Original 300DPI hill visibility diagram was incorrect for zone B. Errata clarifies: if the hill has a crest line, zone B is also hidden.

---

## §brush — Brush
> @source: 300DPI Z.4176-4179
> @errata: none

Flat land covered with rocks, shrubs or small trees is considered brush and is treated as **rough terrain**.

- **Ambush:** Only light infantry can be placed in ambush inside brush.
- **Elephants and camels** treat brush as **open terrain**.

---

## §plantations — Plantations
> @source: 300DPI Z.4182-4185
> @errata: none

Cultivated areas with small trees placed in rows close together like orchards, palm groves and olive groves. Treated as **rough terrain** and offer **cover** to units located in them.

- **Ambush:** All troops **except elephants** may be placed in ambush.
- **Shooting:** A unit, except LI, that shoots from a plantation does so with a **penalty of −1**.

---

## §fields — Fields
> @source: 300DPI Z.4188-4191
> @errata: none

Areas of cultivated land with ditches, hedges, low walls or vines. Treated as **rough terrain** but offer **no cover**.

- **Ambush:** Only light infantry can be placed in ambush.
- **Elephants** treat fields as **open terrain**.

---

## §woods — Woods
> @source: 300DPI Z.4194-4197
> @errata: none

Areas covered with trees and undergrowth or jungle. Treated as **difficult terrain** and offer **cover** for the units located there.

- **Ambush:** All troops can be placed in ambush.
- **Shooting:** A unit, except LI, that shoots from a wood does so with a **penalty of −1**.

---

## §marsh — Marsh
> @source: 300DPI Z.4200-4203
> @errata: none

Wetland or bogs sparsely populated with trees and bushes. Treated as **difficult terrain** but offers **no cover**.

- **Ambush:** Only light infantry can be placed in ambush.
- **Shooting:** A unit, except LI, that shoots from a marsh does so with a **penalty of −1**.

---

## §gully — Gully
> @source: 300DPI Z.4206-4215
> @errata: none

A depression below the level of the surrounding terrain. Treated as **rough terrain** but offers **no cover**.

- **Ambush:** All troops **except elephants** may be placed in ambush.
- **Combat bonus:** Units situated outside a gully have a **+1 bonus in combat** against opponents situated at least partially in the gully.
- **Visibility:** Units entirely inside a gully are **invisible** from the outside except to units within **1 UD of the edge** of the gully.
- **Shooting:** Units inside a gully cannot shoot at or be shot at by an enemy situated at more than **1 UD** from the edge of the gully. Units in the gully can shoot at each other. It is possible to shoot over a gully.

---

## §sand-dunes — Sand Dunes
> @source: 300DPI Z.4218-4221
> @errata: none

Areas of soft sand with dunes. Treated as **difficult terrain** and offer **no cover**.

- **Camels** treat this terrain as **rough for movement**, but are **not penalised in combat**.
- **Ambush:** Only light infantry can be placed in ambush.
- **Shooting:** A unit, except LI and camelry, that shoots from sand dunes does so with a **penalty of −1**.

---

## §roads — Road
> @source: 300DPI Z.4224-4227, Z.4458-4467
> @errata: applied
> @errata-ref: errata.terrain.roads-ambush

A road must be **1 UD wide** and between **10 to 30 UD in length**. It can pass through all other types of terrain (except a coastal zone and impassable terrain) and allows troops to move more quickly.

- **Combat:** The road does not change the type of terrain crossed in regards to combat. For example, a unit fighting on a forest road is considered to be in difficult terrain.
- **Connectivity:** A road must go from one table edge to another table edge, a village or another section of road.
- **Ambush:** Ambush is possible depending on the terrain the road passes through. It is therefore possible to place an ambush marker on a road passing through a terrain.

### Road Placement (from §terrain-placement)

The road is the last terrain piece to be placed. The player rolls 2D6 to select two sectors of the table. The road is then placed to connect any table edges in the two indicated sectors. If both dice indicate the same sector, the player can then choose any two sectors.

- If a road runs along a table edge it must be placed entirely **more than 2 UD** from the edge.
- The road may pass over other terrain **except** a coastal zone or impassable terrain other than a flooded river.
- If the road passes over a river (even if flooded) then a **bridge or ford** is considered to be at the crossing.

> **@note (errata applied):** Original Terrain Table showed "Not possible" for ambush on road. Errata replaces with "Depending on terrain." Ambush marker can be placed on a road passing through qualifying terrain.

---

## §village — Village
> @source: 300DPI Z.4230-4233, Z.4417-4429
> @errata: none

A village is an area with buildings, walls and a road passing through or ending in it. A village is considered **difficult terrain** and offers **cover** to all units.

- **Ambush:** All troops **except elephants and WWg** may ambush inside a village.
- **Shooting:** A unit, except LI, shooting from a village does so with a **penalty of −1**.

### Village Placement (from §terrain-placement)

Only the **defender** can attempt to place a village. This is not automatic; the player must first roll a D6 and get a **4+**. If unsuccessful the player must choose another element of terrain other than a village.

The player chooses a **flank sector** to place the village. If there is already a river or coastal area the village must be placed **touching** the river or coastal area. The player then rolls 1D6 to determine the position of the village within the sector as for other terrain.

The player also places a road running to or crossing the village and connecting it to table edges or another road. This additional road is placed at the player's choice without rolling any dice and does not count towards terrain limits.

If the region allows it, the player may choose to place the village **on a gentle or steep hill**. In this case the hill is entirely covered by the village. The hill counts as an additional terrain selection but it is placed along with the village as a single terrain piece: one single placement die is rolled for both elements.

---

## §terrain-table — Terrain Summary Table
> @source: 300DPI Z.4236-4254
> @errata: applied (roads ambush column)

@cross-ref: §rivers, §hills, §brush, §plantations, §fields, §woods, §marsh, §gully, §sand-dunes, §roads, §village

| Terrain | Category | Ambush | Cover |
|---------|----------|--------|-------|
| River | Variable (1D6) | Not possible | – |
| Coastal Zone | Impassable | Not possible | – |
| Hill (Gentle) | Open (variable with vegetation) | Behind the horizon line | Variable |
| Steep Hill | Difficult | Behind the horizon or crest line | Variable |
| Brush | Rough | Only LI | – |
| Field | Rough | Only LI | – |
| Plantation | Rough | All except elephants | Yes, −1 if shooting |
| Wood | Difficult | All | Yes, −1 if shooting |
| Marsh | Difficult | Only LI | – |
| Sand Dune | Difficult | Only LI | – |
| Gully | Rough | All except elephants | – |
| Road | Same as terrain crossed | Depending on terrain | – |
| Village | Difficult | All except elephants & WWg | Yes, −1 if shooting |
| Impassable | Impassable | Not possible | – |

---

## §game-preparation — Game Preparation
> @source: 300DPI Z.4260-4287
> @errata: none

Each player must first organise their army according to the corresponding army list. They choose their units and allocate them to an army corps, each of which is led by a commander.

**Table dimensions (standard):**
- 120 × 80 cm for 6–15 mm figures (UD of 4 cm)
- 180 × 120 cm for 20–28 mm figures (UD of 6 cm)

### Setup Steps

1. Initiative
2. Choosing and placing terrain elements
3. Placing camps and fortifications
4. Preparing battle plans
5. Placing ambushes on table
6. Deploying troops
7. Dismounting troops
8. Starting battle

---

## §initiative — Initiative
> @source: 300DPI Z.4289-4300
> @errata: none

The initiative value of an army corresponds to the quality of its command and its number of scouts.

### Initiative Calculation

- Total value of all commanders divided by **two** and **rounded down**.
- **+1** if the commander-in-chief is a strategist.
- **Scouting bonus:**
  - +1 if the army contains **2 LH** (or equivalent)
  - +2 if it contains **6 LH** (or equivalent)
  - Each **3 LI** counts as one LH.
  - Example: An army with 2 LH and 12 LI has +2 for scouting.

### Initiative Roll

At the beginning of the game each player rolls 1D6. The player with the highest initiative value adds to the die roll the difference between the two initiative values, **limited to +4**. Whoever gets the highest score wins the initiative, choosing the **region** for the battle and deciding to be the **attacker or the defender**.

---

## §attacker-defender — Attacker/Defender Roles
> @source: 300DPI Z.4303-4328
> @errata: none

### Attacker

- Chooses and places the terrain pieces **second**.
- Tries to adjust the terrain **first**.
- Deploys army corps **second**.
- Can place ambushes only in their **deployment zone**.

### Defender

- Chooses and places the terrain pieces **first** and places an additional **compulsory terrain**.
- Tries to adjust the terrain **second**.
- Deploys army corps **first**.
- Plays **second** (moves second).

---

## §terrain-selection — Terrain Selection and Placement
> @source: 300DPI Z.4330-4455
> @errata: none

### Region and Compulsory Terrain

The player with initiative selects the region for battle. If the player chooses to be the attacker, they select a region from the defender's army list. If they are the defender, they select a region from their own list. Each region has a compulsory terrain that is placed by the defender in addition to their other choices.

| Region | Compulsory Terrain |
|--------|-------------------|
| Plain | Field |
| Forest | Wood |
| Mountain | Steep Hill |
| Desert | Sand Dune |
| Steppes | Gentle Hill |

### Region Terrain Availability

| Terrain | Plain | Forest | Mountain | Desert | Steppes (*) |
|---------|-------|--------|----------|--------|-------------|
| River or Coastal Zone | 1 | 1 | 1 | – | 1 River only |
| Gentle Hill (G) or Steep Hill (S) | 1 G | 2 | 4 (1 S) | 2 | 4 (1 G) |
| Field | 4 (1) | – | – | – | – |
| Brush | – | 3 | 2 | 2 | 3 |
| Plantation | 2 | – | – | 1 | – |
| Wood | – | 4 (1) | 2 | – | – |
| Marsh | 1 | 2 | 1 | – | 1 |
| Sand Dune | – | – | – | 4 (1) | – |
| Gully | 1 | 1 | 2 | 1 | 1 |
| Road | 1 | 1 | 1 | 1 | 1 |
| Village | 1 | 1 | 1 | – | – |
| Impassable | – | 1 | 1 | 1 | – |

> Numbers in brackets indicate the compulsory piece counts towards the maximum.
> (*) In Steppes, only a single hill may be completely covered with brush and be rough terrain.

### Selection Rules

- Defender takes the compulsory terrain piece and chooses **2 to 4** other terrain pieces.
- Attacker chooses **2 to 4** terrain pieces.
- A player cannot choose more than **two identical** terrain pieces, including the compulsory one (e.g. two fields in plain).
- A player must place at least **two** terrain pieces on the battlefield. Road, river, and coastal zone do not count towards this minimum.

### Placing Sequence

1. Defender places the **compulsory** terrain piece.
2. If a **river or coastal zone** is chosen by one of the players, that player attempts to place it (must roll **4+** on 1D6; if unsuccessful, must choose another terrain piece other than a river or coastal zone).
3. Defender places the **village** if there is one (must roll **4+** on 1D6; if unsuccessful, must choose another element).
4. The **defender**, then the **attacker** places all other terrain pieces, except the road.
5. The **road** is always placed on the table **last**.
6. Attacker tries to **adjust** some terrain, then defender.

### River/Coastal Zone Placement

There can be only **one** element of this type on the table. If the defender has not successfully selected a river or coastal zone, the attacker can try to select either. The selection is not guaranteed; the player must first roll a D6 and get a **4+**. If unsuccessful the player must choose another terrain piece other than a river or a coastal zone.

The river or coastal zone must be placed along the **short edge** of the table, on the right or left at the player's choice, providing it will fit there. A river must be placed to be entirely between **2 and 6 UD** from the chosen table edge. The difficulty of the river is determined when placed.

A coastal zone is completely impassable and extends **4 UD** in from the chosen edge.

### Sectors and Placement

The game table is divided into **six areas of 10 × 10 UD** called sectors (Left/Center/Right in each player's half).

For each terrain piece selected (except the road), the player rolls **2D6**. One die is nominated to indicate the **sector** where the terrain must be placed; the other indicates its **position** relative to the table edges:

| 1D6 | Terrain Position |
|-----|-----------------|
| 1–4 | Must touch one edge of the table or a river or coastline |
| 5–6 | Must be at least 2 UD from all edges of the table |

### Placement Restrictions

- Each terrain piece must be placed **entirely within** the sector indicated by the placement die.
- No terrain piece (except a road) may be placed **on another**.
- The first time a terrain piece cannot be placed due to lack of space, the player may **re-roll** the dice for placement. This re-roll is allowed **only once** per player. If the terrain still cannot be placed, it is then discarded.
- **Balance rule:** If at any point one player's half of the table has **3 or more** terrain pieces (excluding road, river or coastal zone) more than the other half, the next terrain piece is placed in the half of the table with the **fewest** terrain pieces. Sector placement uses 1D6: 1–2 = left; 3–4 = center; 5–6 = right.
- **Impassable terrain** cannot be placed in a central sector. Both D6 are re-rolled until a non-central sector is selected.
- If a terrain element cannot be placed on the table, it is simply discarded.

---

## §terrain-adjustment — Terrain Adjustment
> @source: 300DPI Z.4469-4498
> @errata: none

Once all terrain pieces have been placed, players who chose **fewer pieces than the maximum allowed** may attempt to move or remove terrain pieces.

### Non-Adjustable Terrain

Only terrain other than **roads, a river, a coastal zone and a village** (including the hill on which it is placed) can be moved or removed. A **compulsory** terrain piece can be moved but **not removed** from the table.

### Number of Adjustments

| Pieces Chosen | Adjustment Attempts |
|---------------|-------------------|
| 2 terrain pieces | 2 attempts |
| 3 terrain pieces | 1 attempt |
| 4 terrain pieces | 0 attempts |

- Compulsory terrain placed by the defender does **not** count towards these totals.
- Only **one attempt per player per terrain piece** can be made (except by a Strategist).
- If the army is commanded by a **Strategist**, the player may attempt to adjust **one additional piece** or **re-roll** the D6 once if an attempt fails.
- The player can choose a terrain piece placed by themselves or by the opponent.
- It is not mandatory to attempt to adjust any terrain pieces.

### Adjustment Table

For each attempt, the player selects a terrain piece and rolls a D6:

| 1D6 | Terrain Adjustment |
|-----|-------------------|
| 1–2 | Terrain stays in place |
| 3–4 | Move the terrain piece up to **4 UD** |
| 5 | Move the terrain piece up to **6 UD** **or** rotate the piece (but not both). May **remove** the terrain piece if it is impassable. |
| 6 | Move up to **6 UD** **or** rotate (but not both). May also **remove** the terrain piece except if it is the compulsory one or if another terrain piece has already been removed in this manner. |

### Movement and Rotation Rules

- To rotate a terrain piece, place a finger on any point of the terrain and rotate it while keeping this point fixed.
- After being moved, no terrain can overlap another terrain piece other than a road.
- Removing a piece of impassable terrain from the table is allowed, but it cannot be moved.

---

## §camps-fortifications — Camps & Fortifications
> @source: 300DPI Z.4506-4525
> @errata: none

After all terrain has been placed on the table, each player, starting with the defender, deploys their camp together with any fortifications or obstacles.

### Camps

- The camp must be placed in the player's deployment zone, either **next to the player's table edge** or beside a **river or a coastal zone**.
- If the camp is **fortified**, it can be deployed **anywhere** in the player's deployment zone.
- The camp can only be deployed in **open terrain** and must be accessible by a passage at least **1 UD** wide through open terrain.
- The camp **cannot** be placed on a road.
- **Fortified Camp:** Costs points (see army list budget). **Sacred Camp:** Costs points (see army list budget).

### Fortifications and Obstacles

- Fortifications and obstacles are placed in the player's deployment zone for heavy troops in any type of terrain **except** marshes, a river or coastal zone.
- Fortifications and obstacles must **touch and be aligned** with each other **or** be separated by at least **1 UD** to allow the movement of a unit behind them.

---

## §battle-plan — Battle Plan
> @source: 300DPI Z.4528-4547
> @errata: none

Each player must indicate the disposition of their army in a battle plan. On the battle plan, the player must indicate the following:

- The **position** of each army corps not making a flank march relative to the others (which corps is deployed in the centre, which on the right wing, which on the left).
- Which corps, if any, is making a **flank march** and on which flank it will arrive.
- The **composition** of each ambush.

There is no need to specify the exact disposition of all the units on the plan. The player only has to indicate the position of army corps relative to each other. The battle plan remains **private** until the end of the game. Only reveal triggers expose parts of it.

---

## §ambushes — Ambushes
> @source: 300DPI Z.4551-4605
> @errata: applied
> @errata-ref: errata.terrain.ambushes-deployment-zone, errata.terrain.ambush-reveal-reliable-condition

### Ambush Markers

Units in ambush are not deployed on the table. To indicate their position, players place **ambush markers** on the table. Ambush markers are markers **1 UD square**.

- Each player may place **two** ambush markers, or **three** if the commander-in-chief is a **Strategist**.
- Ambush markers are placed on the table **before** players start deploying their units. The defender places all ambush markers first, followed by the attacker.
- A player can place a **fake ambush** containing no units to deceive the opponent.
- The player must indicate on the battle plan which units are placed in each ambush.

### Placing Ambushes

- Both players can place ambush markers up to **5 UD** in from their own table edge, or up to **7 UD** if the ambush is only of light troops.
- Ambush markers must be placed in terrain that allows troops to make an ambush.
- **Units in ambush cannot be deployed outside the deployment zone of ambush markers.**

### Ambush Content

- Max **4 units** per ambush (no Artillery, Scythed Chariots, War Wagons).
- Must form a **valid group** in the terrain or be out of sight of the enemy.
- Commander must **not** be the CiC.
- Fake ambush (0 units) is allowed.

### Ambush Behaviour Before Reveal

- Until it has been revealed, an ambush is treated as an **enemy unit**, even if it is a fake ambush.
- A unit **cannot make a second or third move** if it moves to within **4 UD** of an enemy ambush.
- It is **not possible to charge** an ambush marker; it must be discovered first.

### Automatic Reveal

An ambush is automatically revealed if:

- An enemy unit approaches within **1 UD** of the marker.
- An enemy has a **clear line of sight** to the marker. An ambush behind a hill is revealed if the enemy's line of sight is not blocked by a horizon line or crest line.
- A friendly unit **passes through** the marker (interpenetration).

### Reveal Procedure

When a unit reaches a position to discover an ambush or comes within 1 UD of the marker, it must **stop its movement**. The opponent must then indicate if the ambush contains units or not:

- **Fake ambush:** The marker is removed and the enemy unit can finish its movement.
- **Real ambush:** All units placed in the ambush are deployed on the table respecting the following rules:
  - All units of the ambush must form a **valid group** and must be inside the terrain or out of sight of the enemy at the start of its movement.
  - **One of the units** in each ambush must be placed entirely on the ambush marker.
  - Other units in ambush cannot be deployed closer than **1 UD** to any enemy unit.

### Voluntary Reveal

- A player can reveal an ambush during **their own movement phase** by deploying the units on the table. It is not necessary to spend CP as long as the units do not move.
- A player can also reveal units in ambush during the **opponent's movement phase** as soon as an enemy unit is or comes within **4 UD** of the marker. The enemy unit can continue its move but **cannot charge** the units that were in ambush.

### Illegal Ambush Deployment

If a player has made a mistake in an ambush or if units cannot be deployed, they are placed by the opponent along the **long table edge** in the area where their corps was deployed. In a tournament, the referee may also decide that these units have fled the battle. They are then **not counted as losses** but are deducted from the army's cohesion value.

### Reliability Condition (Errata)

@cross-ref: §hesitant-corps

When a hesitant corps has units in ambush and the ambush is revealed: the corps only becomes reliable when an enemy is within **4 UD** of an ambush **unit** (not just the marker). Otherwise, the corps remains hesitant.

> **@note (errata applied):** Original 300DPI did not specify deployment zone restriction for ambush units (they cannot be deployed outside the ambush marker deployment zone). Original did not clarify that ambush reveal only makes a corps reliable when enemy is within 4 UD of an actual unit, not just the marker.

### Ambush-Corps CP Rolling

@note: If an entire army corps is placed in ambush, the player can roll the die each game-turn to determine CP (even if it is not used). This can confuse the opponent who does not then know if the corps is in ambush or on a flank march.

---

## §deployment — Deployment
> @source: 300DPI Z.4608-4647
> @errata: applied
> @errata-ref: errata.terrain.heavy-artillery-deployment, errata.terrain.fortification-mandatory-deployment

### Sequence of Deployment

Once the players have made their battle plans and placed their ambushes, they begin to deploy their corps on the table. Starting with the **defender**, the players each deploy one corps in turn until **all visible corps** are on the table. All units except those in a corps on a flank march or those placed in ambush must be deployed on the table.

The player describes troops to their opponent at the time of placement on the table (type, quality, abilities).

### Deployment Rules

- The corps should be deployed clearly as a **left wing, a center and a right wing**. A corps may **not** be deployed behind another.
- Each corps must deploy inside a **rectangular zone** that cannot overlap. Their positions must match those defined in the battle plan.
- All units belonging to the same corps (even if in ambush) must be deployed inside their zone. All units (unless in ambush) must be in **command range** of their commander.
- Only the **relative position** of the deployment zones is important. The exact position of the deployment zones does not have to be specified in relation to a terrain. Units are placed freely within their deployment zone.

### Deployment Zone — Standard Table (120 × 80 cm)

| Unit Type | Flank-Abstand | Long-Edge-Abstand |
|-----------|--------------|-------------------|
| Light troops | 0 UD (up to the flank edge) | ≤ 7 UD |
| All other units (including camp) | ≥ 4 UD from flank edges | ≤ 5 UD |
| Units in ambush | Larger area (see §ambushes) | Larger area (see §ambushes) |

### Deployment Zone — Non-Standard Table

If the table is a non-standard size, the deployment zone is adjusted:

| Unit Type | Lateral-Abstand | Center-Line-Abstand |
|-----------|----------------|--------------------|
| Light troops | — | ≥ 3 UD from center line |
| Other troops | ≥ 4 UD from lateral edges | ≤ 5 UD from center line |

### Terrain Restrictions

No unit can be deployed in a coastal zone, a river or in a terrain element in which it cannot move (e.g. artillery in difficult terrain) unless on a road.

**Heavy Artillery (Errata):** Heavy artillery can only be deployed in **clear terrain**. It **cannot** be deployed on a road that crosses rough or difficult terrain.

### Deployment Complete

Once all units have been placed on the table, the player announces to their opponent that their deployment is complete. If asked, a player should inform their opponent if some units are not visible, but without specifying whether they are in ambush and/or flank marching.

### Fortifications Mandatory Deployment (Errata)

If the player has fortifications or obstacles in their list, they **must always deploy them** on the table. They cannot choose not to deploy them to prevent the opponent from dismounting.

> **@note (errata applied):** Original 300DPI did not specify that heavy artillery is restricted to clear terrain deployment, nor that fortification/obstacle deployment is mandatory.

---

## §dismounting — Dismounting
> @source: 300DPI Z.4649-4652
> @errata: none

The choice to dismount troops is made **after all corps have been deployed** on the table. The **defending player chooses first**, then the attacker. Troops dismount according to their type (see unit-specific rules).

---

## §flank-march — Flank March
> @source: 300DPI Z.4661-4723
> @errata: applied
> @errata-ref: errata.terrain.flank-march-reliable

A corps sent on a flank march is not placed on the table during the deployment phase. It is sent to make a manoeuvre around the battlefield, arriving via one flank edge of the table. The player must indicate on their battle plan which corps has been sent on the flank march and on which flank it will arrive.

### Conditions

- Each player can attempt only **one flank march**.
- A flank march **cannot** be made on a flank that is blocked by a **coast zone or an impassable river**.
- A corps sent on a flank march **cannot include** war wagons, scythed chariots or artillery (lack of necessary manoeuvrability).

### Arrival

At the beginning of each movement phase the player must roll 1D6 for the corps sent on a flank march. A score of **6** on the first attempt or a **5 or 6** on subsequent rolls means that the flank march will arrive **during next game-turn**. Add **+1** to the D6 if the corps on a flank march consists only of light cavalry.

| Attempt | Success Roll |
|---------|-------------|
| 1st attempt | D6 = 6 → arrives next game-turn |
| 2nd+ attempt | D6 = 5–6 → arrives next game-turn |
| LH-only corps | +1 to the D6 |

When a flank march is about to arrive, the player must declare to the opponent the table edge on which the flank march will arrive according to what is noted on the battle plan.

### Entry

- Units can enter from **anywhere along the chosen short/flank edge**.
- The **first move** must be **perpendicular** to the edge of the table and is measured from the table edge. It can be either a simple move in a straight line with no manoeuvre, or a charge straight ahead. All other rules for movement apply as normal.
- All troops are considered to be **in command range** the turn they enter on the table.
- If some units cannot enter the table (because there is not enough room or the commander does not have enough CP to move them), they are **lost** and removed from play.
- Units lost in this manner reduce the army's cohesion but do **not** count as losses when calculating army demoralisation.

### Fleeing from a Flank March (Panic)

When the units of a flank march move onto the table, all enemy units (including those in ambush) that are **4 UD or less** from the entry points will **panic and flee** as follows:

- If the unit is **not in melee or in melee support**, it makes an **evade move** in a direction perpendicular to the entry edge of the flank march. If the unit is not normally allowed to evade, it still makes an evade move but **loses one cohesion point**. This can lead to becoming Routed if it had only one point of cohesion left.
- If the unit is **in melee or in melee support**, it **does not evade** and continues the fight.
- **Artillery and war wagons** units are **automatically eliminated** even if they are not in melee. It is assumed the crews have become demoralised by the unexpected arrival of enemies and fled.
- Units that flee from a flank march can **burst through** friends if their path is blocked by enemy units.

### Driving Back a Flank March

If both players have ordered a flank march on the **same edge** of the table, the corps with the **fewest units** is driven back. When comparing the size of the corps, **light units are counted as half a unit** each. If the two corps are the same size, **both** are driven back.

**Errata — Hesitant becomes Reliable:** If one of the flank marches is hesitant, it **immediately becomes reliable** at the moment the enemy flank march enters the table.

- A flank march that is **driven back** enters the table during the **next movement phase** of the owning player. It must enter from the flank edge up to **5 UD** from the player's base edge.
- The first movement must be a simple move in a straight line **without manoeuvre or charge**.
- The arrival of a repulsed flank march **does not cause enemy units to flee**.
- Units of a repulsed flank march who approach within **4 UD** of an enemy become **Disordered**.
- The units of the **victorious** flank march enter the table in the next movement phase. Their arrival causes the enemy to flee (see above).

> **@note (errata applied):** Original 300DPI mentioned that if one of the flank marches is hesitant, "it immediately becomes reliable at the moment the enemy flank march enters" (Z.4715-4716). Errata confirms: the hesitant flank march immediately becomes reliable when it enters the table (driven back situation). This is consistent with the 300DPI.

---

## §hesitant-corps — Hesitant Corps (Allied/Unreliable Commanders)
> @source: 300DPI Z.4725-4749
> @errata: applied
> @errata-ref: errata.terrain.hesitant-corps-ambush

### Trigger

Allied or unreliable commanders may be hesitant and delay their participation in the battle. This is determined on the **first turn** of the game. If the result of the first activation die roll for a corps led by an allied or unreliable commander is equal to **1** (without any modifier), it means the corps is **hesitant**.

### Effects

- A hesitant corps **cannot voluntarily reveal its ambushes**. It must wait until they are discovered by the enemy.
- If a corps on a **flank march** is hesitant, it **cannot enter** the table; it must first become reliable. Starting with the game-turn in which the corps becomes reliable, the player rolls another D6 immediately to verify if the flank march will arrive in the following game-turn (see §flank-march).

### Becoming Reliable

- In each game turn after the first one, if their activation roll is a **6**, it indicates that the corps has become reliable and can join in the battle.
- When a corps becomes reliable a new die roll is used to determine the CP for the game-turn.
- The commander-in-chief can spend **2 CP** (and only 2 CP) each turn to give a **+1 bonus** to the test to become reliable.
- A hesitant corps becomes reliable again **immediately** if the enemy attacks or shoots at it or comes within **4 UD** of one of the corps' units.
- If some units from a hesitant corps are in ambush, the corps becomes reliable if an enemy comes within **1 UD** of the ambush marker (except if fake).

> **@note (errata applied):** Errata clarifies that a hesitant or untested corps cannot voluntarily reveal its ambushes. This is consistent with 300DPI Z.4737.

---

## §solver-requirements — Solver Requirements
> @source: derived from spec rules
> @errata: none

The **Setup-Solver** must enforce the following rules:

| # | Requirement | Type |
|---|------------|------|
| S1 | Setup sequence must be implemented as a state machine with defined transitions (see `sequence-of-play.md`). | MUST |
| S2 | Terrain placement must enforce sector system (6 zones), edge-distance table (1-4/5-6), and balance rules. | MUST |
| S3 | Battle plan data must be stored as private state objects and must NEVER be sent to the opponent. | MUST |
| S4 | Ambush reveal must be triggered by distance (1 UD), LoS, and interpenetration. | MUST |
| S5 | Flank march arrival must trigger perpendicular entry + panic evade for enemy units ≤ 4 UD. | MUST |
| S6 | Hesitant corps logic must block Move/Shoot/Ambush and verify recovery conditions. | MUST |

---

## §cross-references — Cross-References
> @source: derived
> @errata: none

| Topic | Spec |
|-------|------|
| Setup Sequence (State Machine) | `sequence-of-play.md` |
| Initiative Calculation | `sequence-of-play.md` |
| Movement Allowance in Terrain | `movement.md` |
| ZOC and Terrain | `zoc.md` §zoc-terrain |
| Camp Assault | `melee.md` |
| Army Cohesion (incl. Camp Loss) | `rout-and-pursuit.md` §army-cohesion |
| Ambush Reveal — Enemy <1 UD trigger | `charge.md` (charge restrictions on undiscovered ambush) |
| Flank March — Evade movement | `evade.md` §evade-movement |
| Flank March — Burst Through | `evade.md` (burst through rules) |
| Hesitant Corps — CP rolling | `command-and-cp.md` |
| Fortifications — Shooting penalty | `shooting.md` |
| Terrain Combat Penalties | `melee.md` |

