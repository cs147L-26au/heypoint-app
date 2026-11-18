// TEMPORARY dev screen: shows every theme token and asset. Delete before shipping.
import type { FC } from "react";
import { Link, Redirect } from "expo-router";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import type { ImageSourcePropType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { SvgProps } from "react-native-svg";

import DomeAdd from "../../assets/svg/dome-add.svg";
import DomeConfirm from "../../assets/svg/dome-confirm.svg";
import InventoryBox from "../../assets/svg/icon-inventory-box.svg";
import NotificationFace from "../../assets/svg/notification-face.svg";
import Poof from "../../assets/svg/poof.svg";
import Wordmark from "../../assets/svg/wordmark.svg";
import WordmarkAlt from "../../assets/svg/wordmark-alt.svg";
import { ApiTests } from "../components/dev/ApiTests";
import { ComponentGallery } from "../components/dev/ComponentGallery";
import { Label, Section, wrap } from "../components/dev/DevSection";
import { LocationTest } from "../components/dev/LocationTest";
import { colors, radius, spacing, textStyles } from "../theme";
import type { ColorName } from "../theme";

// width/height are each file's own size, used to keep the aspect ratio.
const svgs: { file: string; Svg: FC<SvgProps>; w: number; h: number; show: number; bg?: ColorName }[] = [
  { file: "dome-add.svg", Svg: DomeAdd, w: 853, h: 657, show: 160 },
  { file: "dome-confirm.svg", Svg: DomeConfirm, w: 853, h: 657, show: 160 },
  { file: "icon-inventory-box.svg", Svg: InventoryBox, w: 596, h: 482, show: 64 },
  { file: "notification-face.svg", Svg: NotificationFace, w: 426, h: 429, show: 64 },
  { file: "poof.svg", Svg: Poof, w: 769, h: 977, show: 96 },
  { file: "wordmark.svg", Svg: Wordmark, w: 1639, h: 606, show: 280, bg: "cyan" },
  { file: "wordmark-alt.svg", Svg: WordmarkAlt, w: 1606, h: 548, show: 280 },
];

const pins: { file: string; source: ImageSourcePropType }[] = [
  { file: "marker-undiscovered.png", source: require("../../assets/markers/marker-undiscovered.png") },
  { file: "marker-discovered.png", source: require("../../assets/markers/marker-discovered.png") },
  { file: "marker-created.png", source: require("../../assets/markers/marker-created.png") },
];

export default function DevScreen() {
  // Development only: in preview and production builds, /dev goes straight to the home screen.
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.xxl }}>
        <Link href="/" asChild>
          <Pressable>
            <Text style={textStyles.button}>‹ Back</Text>
          </Pressable>
        </Link>

        <Section title="Screens (mock data)">
          <Link href="/inventory" asChild>
            <Pressable>
              <Text style={[textStyles.button, { color: colors.blue }]}>Inventory grid ›</Text>
            </Pressable>
          </Link>
          <Link href={{ pathname: "/heypoint/[id]", params: { id: "mock-hp-1" } }} asChild>
            <Pressable>
              <Text style={[textStyles.button, { color: colors.blue }]}>View card: undiscovered from Lisa ›</Text>
            </Pressable>
          </Link>
          <Label>Trash on an inventory item removes it until you reload the app.</Label>
        </Section>

        <LocationTest />

        <ApiTests />

        <ComponentGallery />

        <Section title="Colors">
          <View style={wrap}>
            {(Object.keys(colors) as ColorName[]).map((name) => (
              <View key={name} style={{ width: 72, gap: spacing.xs }}>
                <View
                  style={{
                    height: 48,
                    borderRadius: radius.button,
                    borderWidth: 1,
                    borderColor: colors.ink,
                    backgroundColor: colors[name],
                  }}
                />
                <Text style={textStyles.label}>{name}</Text>
                <Label>{colors[name]}</Label>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Type">
          {Object.entries(textStyles).map(([name, style]) => (
            <View key={name} style={{ gap: spacing.xs }}>
              <Label>
                {name} · {style.fontSize}px{"fontFamily" in style ? ` · ${style.fontFamily}` : " · system"}
              </Label>
              <Text style={style}>Hey, I left you a point!</Text>
            </View>
          ))}
        </Section>

        <Section title="Radii">
          <View style={wrap}>
            {Object.entries(radius).map(([name, value]) => (
              <View key={name} style={{ alignItems: "center", gap: spacing.xs }}>
                <View style={{ width: 64, height: 40, borderRadius: value, backgroundColor: colors.cyan }} />
                <Label>
                  {name} · {value}
                </Label>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Spacing">
          {Object.entries(spacing).map(([name, value]) => (
            <View key={name} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
              <View style={{ width: value * 4, height: spacing.md, backgroundColor: colors.pink }} />
              <Label>
                {name} · {value} (bar is 4×)
              </Label>
            </View>
          ))}
        </Section>

        <Section title="SVGs">
          {svgs.map(({ file, Svg, w, h, show, bg }) => (
            <View key={file} style={{ gap: spacing.xs, alignItems: "flex-start" }}>
              <View style={{ backgroundColor: bg ? colors[bg] : undefined, padding: bg ? spacing.md : 0, borderRadius: radius.button }}>
                <Svg width={show} height={(show * h) / w} />
              </View>
              <Label>
                {file} · shown {show}×{Math.round((show * h) / w)}
              </Label>
            </View>
          ))}
        </Section>

        <Section title="Pins (real size)">
          <View style={[wrap, { backgroundColor: colors.cream, padding: spacing.lg, borderRadius: radius.tile }]}>
            {pins.map(({ file, source }) => (
              <View key={file} style={{ alignItems: "center", gap: spacing.xs }}>
                <Image source={source} />
                <Label>{file}</Label>
              </View>
            ))}
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}
