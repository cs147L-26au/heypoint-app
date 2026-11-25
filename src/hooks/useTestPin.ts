import { useCallback, useState } from "react";

import { useSession } from "../context/SessionContext";
import type { HeyPoint } from "../types/heypoint";
import type { LocationCoords } from "./useLocation";

const METERS_PER_DEGREE_LAT = 111320;
const TEST_PIN_OFFSET_M = 40;

/** Dev only: undiscovered HeyPoints 40 m north of you, kept in local state (not saved anywhere). */
export function useTestPin() {
  const [testPins, setTestPins] = useState<HeyPoint[]>([]);
  const { userId } = useSession();

  const addTestPin = useCallback((coords: LocationCoords) => {
    if (!userId) return;
    setTestPins((pins) => [
      ...pins,
      {
        id: `test-pin-${Date.now()}`,
        sender_id: "test-sender", // not a real person; cards show "Someone"
        recipient_id: userId,
        lat: coords.latitude + TEST_PIN_OFFSET_M / METERS_PER_DEGREE_LAT,
        lng: coords.longitude,
        text: "Test pin",
        image_url: null,
        created_at: new Date().toISOString(),
        collected_at: null,
        hidden_for_sender: false,
        hidden_for_recipient: false,
        reply_to_id: null,
      },
    ]);
  }, [userId]);

  return { testPins, addTestPin };
}
