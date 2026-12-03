import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        <div
          style={{
            width: 140,
            height: 58,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            borderRadius: "50%",
            border: "4px solid rgba(99, 102, 241, 0.65)",
            background: "#e4e9ff",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#00b4d8",
            }}
          />
          <div
            style={{
              width: 52,
              height: 16,
              borderRadius: 999,
              background: "#3b5bdb",
            }}
          />
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#059669",
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
