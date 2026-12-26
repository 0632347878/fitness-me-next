// Exercise pictures. free-exercise-db keeps two frames per exercise: `/0.jpg`
// (start) and `/1.jpg` (finish). Web loads them through its own proxy; the app
// loads them directly and expo-image caches them on the device.
// Port of apps/web/src/utils (without the Lottie override for the floor crunch,
// which falls back to its pictures).
const WEB_ORIGIN = "https://repwise.online";

const LOCAL_BY_NAME: Record<string, string> = {
  "DB Superman": "/exercises/DB-superman-0.png",
};

export function exerciseFrames(
  gifUrl: string | null | undefined,
  name?: string | null,
): { start: string; finish: string | null } | null {
  const source = (name ? LOCAL_BY_NAME[name] : undefined) ?? gifUrl;
  if (!source) return null;
  const start = source.startsWith("/") ? `${WEB_ORIGIN}${source}` : source;
  const finish = start
    .replace(/\/0\.jpg$/i, "/1.jpg")
    .replace(/-0(\.(?:png|jpe?g|webp|gif))$/i, "-1$1");
  return { start, finish: finish === start ? null : finish };
}
