import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const field = "min-h-11 w-full rounded-md border border-border bg-card px-3 text-base aria-invalid:border-error";

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn(field, className)} {...props} />
);
export const Select = ({ className, ...props }: ComponentProps<"select">) => (
  <select className={cn(field, className)} {...props} />
);
export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={cn(field, "py-2", className)} {...props} />
);
