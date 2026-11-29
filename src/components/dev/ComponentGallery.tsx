// TEMPORARY: every shared component and variant, shown on the dev screen.
import { useState } from "react";
import { Image, Text, View } from "react-native";

import { ActionButton } from "../ActionButton";
import { BackButton } from "../BackButton";
import { ConfirmPopup } from "../ConfirmPopup";
import { DomeButton } from "../DomeButton";
import { DragDropBanner } from "../DragDropBanner";
import { HeyPointCard } from "../HeyPointCard";
import { InventoryChip } from "../InventoryChip";
import { InventoryTile } from "../InventoryTile";
import { TrashButton } from "../TrashButton";
import { colors, radius, spacing, textStyles } from "../../theme";
import { Label, Section, wrap } from "./DevSection";

// A local asset as a stand-in photo, so the gallery works offline.
const sampleUri = Image.resolveAssetSource(require("../../../assets/icon.png"))?.uri;

// Stand-in card content (the real image and text boxes are built with the screens).
function SampleBox({ text }: { text: string }) {
  return (
    <View style={{ height: 90, borderRadius: radius.button, backgroundColor: colors.white, justifyContent: "center", alignItems: "center" }}>
      <Text style={textStyles.label}>{text}</Text>
    </View>
  );
}

export function ComponentGallery() {
  const [lastTap, setLastTap] = useState("nothing yet");
  const tap = (what: string) => () => setLastTap(what);

  return (
    <View style={{ gap: spacing.xxl }}>
      <Label>Last tap: {lastTap}</Label>

      <Section title="ActionButton">
        <View style={wrap}>
          <ActionButton label="Delete" variant="delete" onPress={tap("delete md")} />
          <ActionButton label="Send" variant="send" onPress={tap("send md")} />
          <ActionButton label="Collect" variant="collect" onPress={tap("collect md")} />
        </View>
        <View style={wrap}>
          <ActionButton label="Delete" variant="delete" size="sm" onPress={tap("delete sm")} />
          <ActionButton label="Send" variant="send" size="sm" onPress={tap("send sm")} />
          <ActionButton label="Collect" variant="collect" size="sm" onPress={tap("collect sm")} />
        </View>
        <View style={wrap}>
          <ActionButton label="Send" variant="send" disabled onPress={tap("disabled")} />
          <ActionButton label="Collect" variant="collect" size="sm" disabled onPress={tap("disabled")} />
        </View>
        <Label>md 118×36 · sm 84×24 · last row disabled</Label>
      </Section>

      <Section title="ConfirmPopup">
        {/* Drawn inside its parent, so preview it in a box the size of the popup. */}
        <View style={{ height: 380 }}>
          <ConfirmPopup visible onConfirm={tap("confirm delete")} onCancel={tap("confirm cancel")} />
        </View>
        <Label>Delete Confirm (296:6245) · on screens it covers the whole screen</Label>
      </Section>

      <Section title="TrashButton">
        <View style={[wrap, { alignItems: "center" }]}>
          <TrashButton size="sm" onPress={tap("trash sm")} />
          <TrashButton size="md" onPress={tap("trash md")} />
        </View>
        <Label>sm 32 (view card) · md 44 (inventory detail)</Label>
      </Section>

      <Section title="BackButton">
        <View style={[wrap, { backgroundColor: colors.cyan, padding: spacing.lg, alignItems: "center" }]}>
          <BackButton onPress={tap("back round")} />
          <BackButton variant="tab" onPress={tap("back tab")} />
        </View>
        <Label>round 60×60, inventory grid and detail (163:1899, 163:1907) · tab, the Exit tab on the view card (156:1903)</Label>
        <Label>no props = goes back, or to the fallback route (default "/") when there is nothing to go back to</Label>
      </Section>

      <Section title="DragDropBanner">
        <DragDropBanner text="Drag and Drop" />
        <DragDropBanner text="Drop it on the map" />
        <Label>min width 248 · grows with longer text</Label>
      </Section>

      <Section title="InventoryChip">
        <View style={{ backgroundColor: colors.cream, height: 70, justifyContent: "center", marginRight: -spacing.xl }}>
          <View style={{ position: "absolute", right: 0 }}>
            <InventoryChip onPress={tap("inventory chip")} />
          </View>
        </View>
        <Label>98×50, flush with the right screen edge</Label>
      </Section>

      <Section title="InventoryTile">
        <View style={[wrap, { backgroundColor: colors.cyan, padding: spacing.lg }]}>
          <InventoryTile />
          <InventoryTile imageUri={sampleUri} date="11/29/26" onPress={tap("tile with image")} />
          <InventoryTile textOnly date="11/29/26" onPress={tap("tile text only")} />
        </View>
        <Label>90×85 · empty, with an image (a sample local asset), and text only (smiley)</Label>
      </Section>

      <Section title="DomeButton">
        {(["add", "confirm"] as const).map((variant) => (
          <View key={variant} style={{ height: 200, backgroundColor: colors.cream, overflow: "hidden" }}>
            <DomeButton variant={variant} onPress={tap(`dome ${variant}`)} />
          </View>
        ))}
        <Label>add · confirm — 225 wide, flat on the bottom edge of its container</Label>
      </Section>

      <Section title="HeyPointCard">
        <View style={{ width: 296, alignSelf: "center", gap: spacing.xxl }}>
          <HeyPointCard tab="sendTo" name="Lisa" onTabPress={tap("tab sendTo")}>
            <SampleBox text="Add Image" />
            <SampleBox text="Add Text" />
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <ActionButton label="Delete" variant="delete" onPress={tap("card delete")} />
              <ActionButton label="Send" variant="send" onPress={tap("card send")} />
            </View>
          </HeyPointCard>
          <HeyPointCard
            tab="exit"
            onTabPress={tap("tab exit")}
            topRight={<TrashButton onPress={tap("card trash")} />}
          >
            <SampleBox text="Photo" />
            <SampleBox text="Studying at Lathrop" />
            <View style={{ alignSelf: "flex-end" }}>
              <ActionButton label="Collect" variant="collect" size="sm" onPress={tap("card collect")} />
            </View>
          </HeyPointCard>
        </View>
        <Label>tabs: sendTo · exit (+ TrashButton topRight)</Label>
      </Section>
    </View>
  );
}
