import React from "react";

export interface VishantiLogoIconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  size?: number | string;
  withBackground?: boolean;
}

export function VishantiLogoIcon({
  size = 36,
  withBackground = false,
  className = "",
  alt = "Vishanti AI Tutor Logo",
  style,
  ...props
}: VishantiLogoIconProps) {
  const pixelSize = typeof size === "number" ? `${size}px` : size;
  const src = withBackground ? "/icon.png" : "/logo-emblem-transparent.png";

  return (
    <img
      src={src}
      alt={alt}
      width={typeof size === "number" ? size : undefined}
      height={typeof size === "number" ? size : undefined}
      className={`object-contain select-none shrink-0 drop-shadow-[0_2px_10px_rgba(0,240,255,0.4)] ${className}`}
      style={{
        width: pixelSize,
        height: pixelSize,
        ...style,
      }}
      {...props}
    />
  );
}

export default VishantiLogoIcon;
