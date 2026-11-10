import { cn } from "../utils/cn";
import { Icon, type IconName } from "./Icons";

interface IconButtonProps {
  label: string;
  icon: IconName;
  onClick: () => void;
  disabled?: boolean;
  tone?: "default" | "danger";
}

export default function IconButton({ label, icon, onClick, disabled, tone = "default" }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-lg text-white/55 transition duration-200 hover:bg-white/10 hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-25",
        tone === "danger" && "hover:bg-rose-500/15 hover:text-rose-300",
      )}
    >
      <Icon name={icon} size={15} />
    </button>
  );
}
