import { useCallback, useState } from "react";

import { CURRENT_USER, OTHER_USERS } from "../lib/testUsers";
import type { HeyPoint } from "../types/heypoint";
import type { LocationCoords } from "./useLocation";

const METERS_PER_DEGREE_LAT = 111320;
const TEST_PIN_OFFSET_M = 40;

/** Dev only: undiscovered HeyPoints 40 m north of you, kept in local state (not saved anywhere). */
export function useTestPin() {
  const [testPins, setTestPins] = useState<HeyPoint[]>([]);

  const addTestPin = useCallback((coords: LocationCoords) => {
    setTestPins((pins) => [
      ...pins,
      {
        id: `test-pin-${Date.now()}`,
        sender_id: OTHER_USERS[0].id,
        recipient_id: CURRENT_USER.id,
        lat: coords.latitude + TEST_PIN_OFFSET_M / METERS_PER_DEGREE_LAT,
        lng: coords.longitude,
        text: "Test pin",
        image_url: null,
        created_at: new Date().toISOString(),
        collected_at: null,
        hidden_for_sender: false,
        hidden_for_recipient: false,
      },
    ]);
  }, []);

  return { testPins, addTestPin };
}
