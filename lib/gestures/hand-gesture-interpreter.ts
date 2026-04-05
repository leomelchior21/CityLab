import { HandLandmarkPoint, HandPoseFrame } from "@/types/citylab";
import { clamp, lerp } from "@/lib/utils";

function distance(a: HandLandmarkPoint, b: HandLandmarkPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function smoothLandmarks(
  previous: HandLandmarkPoint[] | null,
  next: HandLandmarkPoint[],
  alpha = 0.34,
) {
  if (!previous || previous.length !== next.length) {
    return next;
  }

  return next.map((point, index) => ({
    x: lerp(previous[index].x, point.x, alpha),
    y: lerp(previous[index].y, point.y, alpha),
    z: lerp(previous[index].z, point.z, alpha),
  }));
}

function isFingerExtended(
  landmarks: HandLandmarkPoint[],
  tipIndex: number,
  pipIndex: number,
  wristIndex = 0,
) {
  const wrist = landmarks[wristIndex];
  const tip = landmarks[tipIndex];
  const pip = landmarks[pipIndex];
  return distance(wrist, tip) > distance(wrist, pip) * 1.1;
}

export function interpretHandPose(
  landmarks: HandLandmarkPoint[],
  previous?: HandPoseFrame | null,
) {
  const wrist = landmarks[0];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];
  const thumbTip = landmarks[4];
  const palmSize = Math.max(distance(wrist, landmarks[9]), 0.001);
  const pinchDistance = distance(indexTip, thumbTip) / palmSize;

  const opennessRaw =
    (distance(wrist, indexTip) +
      distance(wrist, middleTip) +
      distance(wrist, ringTip) +
      distance(wrist, pinkyTip)) /
    (4 * palmSize);

  const openness = clamp((opennessRaw - 0.9) / 0.9, 0, 1.3);
  const pinchStrength = clamp(1 - (pinchDistance - 0.16) / 0.42, 0, 1);

  const extendedCount = [
    isFingerExtended(landmarks, 8, 6),
    isFingerExtended(landmarks, 12, 10),
    isFingerExtended(landmarks, 16, 14),
    isFingerExtended(landmarks, 20, 18),
  ].filter(Boolean).length;

  const rawGesture =
    pinchStrength > 0.68
      ? "pinch"
      : extendedCount >= 3 && openness > 0.7
        ? "open"
        : extendedCount <= 1 && openness < 0.45
          ? "fist"
          : "neutral";

  const center = {
    x: (wrist.x + indexTip.x + middleTip.x) / 3,
    y: (wrist.y + indexTip.y + middleTip.y) / 3,
  };

  const rotation = Math.atan2(
    landmarks[17].y - landmarks[5].y,
    landmarks[17].x - landmarks[5].x,
  );
  const tilt = Math.atan2(middleTip.y - wrist.y, middleTip.x - wrist.x);
  const depth = clamp((-wrist.z - 0.08) / 0.22, 0, 1);

  if (!previous) {
    return {
      center,
      depth,
      openness: clamp(openness, 0, 1),
      pinchStrength,
      rotation,
      tilt,
      gesture: rawGesture,
    } satisfies HandPoseFrame;
  }

  return {
    center: {
      x: lerp(previous.center.x, center.x, 0.26),
      y: lerp(previous.center.y, center.y, 0.26),
    },
    depth: lerp(previous.depth, depth, 0.22),
    openness: lerp(previous.openness, clamp(openness, 0, 1), 0.24),
    pinchStrength: lerp(previous.pinchStrength, pinchStrength, 0.28),
    rotation: lerp(previous.rotation, rotation, 0.2),
    tilt: lerp(previous.tilt, tilt, 0.2),
    gesture: rawGesture,
  } satisfies HandPoseFrame;
}
