type FishIconProps = {
  color?: "yellow" | "pink" | "blue" | "green" | "purple";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const colors = {
  yellow: "#ffd978",
  pink: "#ffb19d",
  blue: "#8fd6ee",
  green: "#9fe0b5",
  purple: "#b7a5f2",
};

const sizes = {
  sm: 30,
  md: 42,
  lg: 58,
};

export function FishIcon({ color = "yellow", size = "md", className }: FishIconProps) {
  const dimension = sizes[size];

  return (
    <svg
      className={className}
      width={dimension}
      height={Math.round(dimension * 0.62)}
      viewBox="0 0 58 36"
      aria-hidden="true"
      role="img"
    >
      <path d="M8 18 1 8v20z" fill={colors[color]} stroke="#17130f" strokeWidth="3" strokeLinejoin="round" />
      <path
        d="M11 18c0-8 9-14 21-14 9 0 18 5 21 14-3 9-12 14-21 14-12 0-21-6-21-14z"
        fill={colors[color]}
        stroke="#17130f"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M42 9v18" stroke="#17130f" strokeWidth="3" />
      <circle cx="25" cy="14" r="2.3" fill="#17130f" />
      <path d="M12 17h-5M17 8v-4M24 5v-4M18 31v4M27 32v3" stroke="#17130f" strokeWidth="2" />
    </svg>
  );
}
