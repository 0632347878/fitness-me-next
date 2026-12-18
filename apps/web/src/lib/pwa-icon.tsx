import { ImageResponse } from "next/og";

export function pwaIcon(size: number) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0d0d12",
        color: "#e8854a",
        fontFamily: "sans-serif",
        fontSize: Math.round(size * 0.67),
        fontWeight: 900,
      }}
    >
      R
    </div>,
    { width: size, height: size },
  );
}
