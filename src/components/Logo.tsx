import React from "react";
import logo from "../imagem/v.png";

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({
  className = "h-10 w-10",
  size,
}: LogoProps) {
  return (
    <img
      src={logo}
      alt="Videira Logo"
      className={className}
      width={size}
      height={size}
    />
  );
}