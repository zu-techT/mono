using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace MonopolyDeluxe.Core
{
    /// <summary>
    /// Unity 3D (URP) Monopoly Deluxe Game Manager — Single Die (1..6) & Landscape Camera Controller.
    /// Enforces landscape orientation on Android and dispatches box-by-box perimeter movement.
    /// </summary>
    public class MonopolyGameManager : MonoBehaviour
    {
        [Header("Board & Single Die Configuration")]
        [SerializeField] private Transform[] perimeterTileWaypoints; // 20 perimeter boxes (0 = GO .. 19)
        [SerializeField] private StepByStepPawnWalker[] playerPawns;
        [SerializeField] private Transform singleDieTransform;

        [Header("Match State")]
        public int currentTurnIndex = 0;
        public int lastSingleDieValue = 6;
        public bool isRollingOrWalking = false;

        private void Awake()
        {
            // Force Landscape mode on Android builds
            Screen.orientation = ScreenOrientation.SensorLandscape;
            Application.targetFrameRate = 60;
        }

        public void OnRollSingleDieButtonPressed()
        {
            if (isRollingOrWalking) return;
            StartCoroutine(ExecuteSingleDieRollAndWalkRoutine());
        }

        private IEnumerator ExecuteSingleDieRollAndWalkRoutine()
        {
            isRollingOrWalking = true;

            // 1. Single Die Roll (1 to 6)
            lastSingleDieValue = UnityEngine.Random.Range(1, 7);
            yield return StartCoroutine(AnimateSingle3DDieRoutine(lastSingleDieValue));

            // 2. Walk Active Goti (Pawn) Box-by-Box around the perimeter
            StepByStepPawnWalker activePawn = playerPawns[currentTurnIndex];
            if (activePawn != null && perimeterTileWaypoints != null && perimeterTileWaypoints.Length == 20)
            {
                yield return StartCoroutine(activePawn.WalkStepsBoxByBox(
                    perimeterTileWaypoints,
                    lastSingleDieValue
                ));
            }

            // 3. Advance Turn
            currentTurnIndex = (currentTurnIndex + 1) % playerPawns.Length;
            isRollingOrWalking = false;
        }

        private IEnumerator AnimateSingle3DDieRoutine(int resultValue)
        {
            float elapsed = 0f;
            float duration = 0.6f;
            Vector3 startPos = singleDieTransform != null ? singleDieTransform.position : Vector3.zero;

            while (elapsed < duration)
            {
                elapsed += Time.deltaTime;
                float t = elapsed / duration;
                if (singleDieTransform != null)
                {
                    float bounceY = Mathf.Sin(t * Mathf.PI) * 2.2f;
                    singleDieTransform.position = startPos + new Vector3(0f, bounceY, 0f);
                    singleDieTransform.Rotate(new Vector3(540f, 720f, 360f) * Time.deltaTime, Space.Self);
                }
                yield return null;
            }

            if (singleDieTransform != null)
            {
                singleDieTransform.position = startPos;
                singleDieTransform.rotation = GetTopFaceRotationForDieValue(resultValue);
            }
        }

        private Quaternion GetTopFaceRotationForDieValue(int val)
        {
            switch (val)
            {
                case 1: return Quaternion.Euler(0f, 0f, 90f);
                case 2: return Quaternion.Euler(0f, 0f, -90f);
                case 3: return Quaternion.Euler(0f, 0f, 0f);
                case 4: return Quaternion.Euler(180f, 0f, 0f);
                case 5: return Quaternion.Euler(-90f, 0f, 0f);
                case 6: return Quaternion.Euler(90f, 0f, 0f);
                default: return Quaternion.identity;
            }
        }
    }
}
