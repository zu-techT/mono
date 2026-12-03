using System.Collections;
using UnityEngine;

namespace MonopolyDeluxe.Core
{
    /// <summary>
    /// Moves a 3D Monopoly Goti (Pawn) strictly box-by-box along the perimeter tiles
    /// with a parabolic hop arc on every single square (never cutting diagonally across the board).
    /// </summary>
    public class StepByStepPawnWalker : MonoBehaviour
    {
        [Header("Pawn Hop Settings")]
        public int currentTileIndex = 0;
        public float stepDurationSeconds = 0.25f;
        public float hopArcHeight = 0.85f;
        public Vector3 seatLocalOffset = Vector3.zero;

        public IEnumerator WalkStepsBoxByBox(Transform[] boardWaypoints, int stepsToMove)
        {
            int totalTiles = boardWaypoints.Length;

            for (int step = 0; step < stepsToMove; step++)
            {
                int nextTileIndex = (currentTileIndex + 1) % totalTiles;
                Vector3 fromPos = boardWaypoints[currentTileIndex].position + seatLocalOffset;
                Vector3 toPos = boardWaypoints[nextTileIndex].position + seatLocalOffset;

                float elapsed = 0f;
                while (elapsed < stepDurationSeconds)
                {
                    elapsed += Time.deltaTime;
                    float u = Mathf.Clamp01(elapsed / stepDurationSeconds);
                    float smoothU = u * u * (3f - 2f * u); // SmoothStep

                    Vector3 horizontalPos = Vector3.Lerp(fromPos, toPos, smoothU);
                    float parabolicY = Mathf.Sin(u * Mathf.PI) * hopArcHeight;

                    transform.position = new Vector3(
                        horizontalPos.x,
                        fromPos.y + parabolicY,
                        horizontalPos.z
                    );
                    yield return null;
                }

                transform.position = toPos;
                currentTileIndex = nextTileIndex;
            }
        }
    }
}
