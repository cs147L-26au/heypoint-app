import { useSession } from "../context/SessionContext";
import { hasUnreadReplies } from "../lib/unreadReplies";
import type { HeyPoint } from "../types/heypoint";
import { HeyPointMarker } from "./HeyPointMarker";

type Props = {
  undiscovered: HeyPoint[];
  collected: HeyPoint[];
  created: HeyPoint[];
  onSelect: (id: string) => void;
};

/** All three lists as map markers (a speech bubble on those with an unread reply). Render inside a MapView. */
export function HeyPointMarkers({ undiscovered, collected, created, onSelect }: Props) {
  const { userId } = useSession();
  return (
    <>
      {undiscovered.map((h) => (
        <HeyPointMarker key={`u-${h.id}`} heypoint={h} type="undiscovered" onSelect={onSelect} />
      ))}
      {collected.map((h) => (
        <HeyPointMarker key={`d-${h.id}`} heypoint={h} type="discovered" unread={hasUnreadReplies(h, userId)} onSelect={onSelect} />
      ))}
      {created.map((h) => (
        <HeyPointMarker key={`c-${h.id}`} heypoint={h} type="created" unread={hasUnreadReplies(h, userId)} onSelect={onSelect} />
      ))}
    </>
  );
}
