import { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
};

export function Button({
  className,
  variant = "secondary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border transition duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 disabled:cursor-not-allowed disabled:opacity-45",
        variant === "primary" &&
          "border-cyan-300/50 bg-cyan-300/14 text-cyan-50 hover:border-cyan-200/60 hover:bg-cyan-300/18",
        variant === "secondary" &&
          "border-white/10 bg-white/5 text-white/86 hover:border-white/18 hover:bg-white/8",
        variant === "ghost" &&
          "border-transparent bg-transparent text-white/68 hover:bg-white/6 hover:text-white/92",
        size === "sm" ? "h-9 px-3 text-xs" : "h-10 px-4 text-sm",
        className,
      )}
      {...props}
    />
  );
}
