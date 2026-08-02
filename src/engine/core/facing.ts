import type { Vector } from './geometry';

// === FACING / ORIENTIERUNG (ADR-006 §Decision) ===
/**
 * Normalisiert einen Winkel in Grad auf das halboffene Intervall [0, 360).
 * 0° = rechts, 90° = unten, positive Drehung = clockwise.
 * Beispiele: normalizeAngle(370) = 10, normalizeAngle(-90) = 270, normalizeAngle(0) = 0.
 * @rule operational.geometry.orientation
 * @source ADR-006 §Decision (facingDegrees ∈ [0, 360))
 */
export function normalizeAngle(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Grad → Radiant Umrechnungsfaktor.
 * @source ADR-006 §Decision (theta = facingDegrees * PI / 180)
 */
const DEG_TO_RAD = Math.PI / 180;

/**
 * Einheits-Forward-Vektor aus Facing-Winkel: (cos theta, sin theta).
 * Beispiele: 0° → (1, 0), 90° → (0, 1), 180° → (-1, 0), 270° → (0, -1).
 * @rule operational.geometry.orientation
 * @source ADR-006 §Decision (unit forward vector = (cos(theta), sin(theta)))
 */
export function forwardVector(facingDegrees: number): Vector {
  const theta = facingDegrees * DEG_TO_RAD;
  return { x: Math.cos(theta), y: Math.sin(theta) };
}

/**
 * Rechtwinkliger Right-Flank-Einheitsvektor: (-sin theta, cos theta).
 * Beispiele: 0° → (0, 1), 90° → (-1, 0), 180° → (0, -1), 270° → (1, 0).
 * @rule operational.geometry.orientation
 * @source ADR-006 §Decision (right-lateral vector = (-sin(theta), cos(theta)))
 */
export function rightVector(facingDegrees: number): Vector {
  const theta = facingDegrees * DEG_TO_RAD;
  return { x: -Math.sin(theta), y: Math.cos(theta) };
}

// === POSE-GEOMETRIE (ADR-006 §Decision) ===
/**
 * Die 4 Eckpunkte einer Unit-Basis (frontLeft, frontRight, rearRight, rearLeft).
 * Benennung aus Sicht der Einheit: Front = Blickrichtung, Rear = entgegengesetzt.
 */
export type Corners = {
  readonly frontLeft: Vector;
  readonly frontRight: Vector;
  readonly rearRight: Vector;
  readonly rearLeft: Vector;
};

/**
 * Berechnet die 4 Eckpunkte der Unit-Basis aus Pose (Zentrum + Facing) und BaseProfile.
 * - Front-Mitte:   position + f * (depthUd / 2)
 * - Rear-Mitte:    position - f * (depthUd / 2)
 * - Right-Flanke:  position + r * (widthUd / 2)
 * - Left-Flanke:   position - r * (widthUd / 2)
 * Pure function: gibt neue Vektoren zurück, mutiert keine Eingaben.
 * @rule operational.geometry.orientation
 * @source ADR-006 §Decision (canonical edges aus forward f, right-lateral r, width w, depth d)
 */
export function calculatePoseCorners(
  pose: { xUd: number; yUd: number; facingDegrees: number },
  baseProfile: { widthUd: number; depthUd: number }
): Corners {
  const f = forwardVector(pose.facingDegrees);
  const r = rightVector(pose.facingDegrees);
  const halfDepth = baseProfile.depthUd / 2;
  const halfWidth = baseProfile.widthUd / 2;

  const frontX = pose.xUd + f.x * halfDepth;
  const frontY = pose.yUd + f.y * halfDepth;
  const rearX = pose.xUd - f.x * halfDepth;
  const rearY = pose.yUd - f.y * halfDepth;

  const rightX = r.x * halfWidth;
  const rightY = r.y * halfWidth;

  return {
    frontLeft: { x: frontX - rightX, y: frontY - rightY },
    frontRight: { x: frontX + rightX, y: frontY + rightY },
    rearRight: { x: rearX + rightX, y: rearY + rightY },
    rearLeft: { x: rearX - rightX, y: rearY - rightY },
  };
}
