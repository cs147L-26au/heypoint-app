import type { HeyPoint } from "../types/heypoint";
import { HeyPointMarker } from "./HeyPointMarker";

type Props = {
  undiscovered: HeyPoint[];
  collected: HeyPoint[];
  created: HeyPoint[];
  onSelect: (id: string) => void;
};

/** All three lists as map markers. Render inside a MapView. */
export function HeyPointMarkers({ undiscovered, collected, created, onSelect }: Props) {
  return (
    <>
      {undiscovered.map((h) => (
        <HeyPointMarker key={`u-${h.id}`} heypoint={h} type="undiscovered" onSelect={onSelect} />
      ))}
      {collected.map((h) => (
        <HeyPointMarker key={`d-${h.id}`} heypoint={h} type="discovered" onSelect={onSelect} />
      ))}
      {created.map((h) => (
        <HeyPointMarker key={`c-${h.id}`} heypoint={h} type="created" onSelect={onSelect} />
      ))}
    </>
  );
}
