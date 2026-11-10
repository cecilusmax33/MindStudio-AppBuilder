import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";

type Direction = "up" | "left" | "right" | "fade";

interface RevealProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Stagger delay in milliseconds. */
  delay?: number;
  direction?: Direction;
  threshold?: number;
}

/**
 * Fades and slides its children into place the first time they enter the
 * viewport (IntersectionObserver), then disconnects to stay cheap.
 */
export default function Reveal({
  children,
  className,
  style,
  delay = 0,
  direction = "up",
  threshold = 0.12,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  const vars = { ...style, "--delay": `${delay}ms` } as CSSProperties;

  return (
    <div
      ref={ref}
      style={vars}
      className={cn("reveal", `reveal-${direction}`, visible && "is-visible", className)}
    >
      {children}
    </div>
  );
}
