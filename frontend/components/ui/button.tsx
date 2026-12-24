import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-3 rounded-lg font-bold transition-colors disabled:opacity-60 disabled:pointer-events-none [&_svg]:size-[18px]",
  {
    variants: {
      variant: {
        default: "bg-cyan-400 text-[#090e17] hover:bg-cyan-300",
        outline: "border border-slate-600 hover:bg-slate-800 text-white",
      },
      size: { default: "h-13 px-6 text-[15px]", sm: "h-11 px-5 text-sm" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
