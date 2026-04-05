"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { interpretHandPose, smoothLandmarks } from "@/lib/gestures/hand-gesture-interpreter";
import { HandLandmarkPoint, HandTrackingStatus } from "@/types/citylab";

type UseHandTrackingOptions = {
  enabled: boolean;
  onStatusChange: (payload: {
    status: HandTrackingStatus;
    message: string;
  }) => void;
  onFrame: (payload: {
    landmarks: HandLandmarkPoint[];
    pose: ReturnType<typeof interpretHandPose> | null;
  }) => void;
};

const MODEL_ASSET =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const WASM_ROOT =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm";

export function useHandTracking({
  enabled,
  onStatusChange,
  onFrame,
}: UseHandTrackingOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const previousLandmarksRef = useRef<HandLandmarkPoint[] | null>(null);
  const previousPoseRef = useRef<ReturnType<typeof interpretHandPose> | null>(null);

  const emitStatus = useEffectEvent(onStatusChange);
  const emitFrame = useEffectEvent(onFrame);

  useEffect(() => {
    let cancelled = false;

    async function startTracking() {
      if (!enabled) {
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        emitStatus({
          status: "unsupported",
          message:
            "This browser does not expose webcam access. Use sliders and mouse controls instead.",
        });
        return;
      }

      emitStatus({
        status: "loading",
        message: "Loading hand tracking model and requesting webcam access...",
      });

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 960 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if (!handLandmarkerRef.current) {
          const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
          handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_ASSET,
            },
            numHands: 1,
            runningMode: "VIDEO",
            minHandDetectionConfidence: 0.45,
            minHandPresenceConfidence: 0.45,
            minTrackingConfidence: 0.45,
          });
        }

        emitStatus({
          status: "active",
          message:
            "Hand tracking is live. Use a clear open palm or pinch gesture in front of the camera.",
        });

        const tick = () => {
          if (
            cancelled ||
            !videoRef.current ||
            !handLandmarkerRef.current ||
            videoRef.current.readyState < 2
          ) {
            frameRef.current = window.requestAnimationFrame(tick);
            return;
          }

          const result = handLandmarkerRef.current.detectForVideo(
            videoRef.current,
            performance.now(),
          );
          const points = result.landmarks?.[0]?.map((point) => ({
            x: point.x,
            y: point.y,
            z: point.z,
          }));

          if (points?.length) {
            const smoothed = smoothLandmarks(previousLandmarksRef.current, points);
            const pose = interpretHandPose(smoothed, previousPoseRef.current);
            previousLandmarksRef.current = smoothed;
            previousPoseRef.current = pose;
            emitFrame({
              landmarks: smoothed,
              pose,
            });
          } else {
            previousLandmarksRef.current = null;
            previousPoseRef.current = null;
            emitFrame({
              landmarks: [],
              pose: null,
            });
          }

          frameRef.current = window.requestAnimationFrame(tick);
        };

        frameRef.current = window.requestAnimationFrame(tick);
      } catch (error) {
        const name = error instanceof DOMException ? error.name : "UnknownError";
        emitStatus({
          status: name === "NotAllowedError" ? "denied" : "error",
          message:
            name === "NotAllowedError"
              ? "Camera access was denied. Continue with sliders or re-enable webcam access."
              : "Hand tracking could not start. The simulation remains fully usable with mouse and sliders.",
        });
      }
    }

    void startTracking();

    return () => {
      cancelled = true;

      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      previousLandmarksRef.current = null;
      previousPoseRef.current = null;
    };
  }, [enabled]);

  return {
    videoRef,
  };
}
