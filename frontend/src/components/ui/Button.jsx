import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary: "bg-neon text-forest-900 font-semibold hover:brightness-95",
  secondary: "bg-surface-200 text-forest-700 hover:bg-surface-300 font-medium",
  ghost: "bg-transparent text-forest-600 hover:bg-surface-100 font-medium",
  danger: "bg-red-50 text-red-600 hover:bg-red-100 font-medium",
  outline: "bg-white text-forest-700 ghost-border hover:bg-surface-100 font-medium",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-11 px-5 text-sm gap-2",
};

export default function Button({
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  size = "md",
  type = "button",
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center rounded-xl select-none",
        "transition-colors duration-150 ease-unslop",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2",
        isDisabled ? "opacity-50 cursor-not-allowed" : "active:scale-[0.98]",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {loading && (
        <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
