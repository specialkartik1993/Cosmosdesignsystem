"use client";

import * as React from "react";
import { OTPInput, OTPInputContext } from "input-otp";
import { MinusIcon } from "lucide-react";

import { cn } from "./utils";

function InputOTPBase({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string;
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "flex items-center gap-2 has-disabled:opacity-50",
        containerClassName,
      )}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  );
}

const InputOTP = React.forwardRef<React.ElementRef<typeof OTPInput>, Omit<React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string;
}, "ref">>(
  (props, ref) => InputOTPBase({ ...props, ref } as any),
);
InputOTP.displayName = "InputOTP";

function InputOTPGroupBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  );
}

const InputOTPGroup = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => InputOTPGroupBase({ ...props, ref } as any),
);
InputOTPGroup.displayName = "InputOTPGroup";

function InputOTPSlotBase({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number;
}) {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "data-[active=true]:border-ring data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40 aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive dark:bg-input/30 border-input relative flex h-9 w-9 items-center justify-center border-y border-r text-sm bg-input-background transition-all outline-none first:rounded-l-md first:border-l last:rounded-r-md data-[active=true]:z-10 data-[active=true]:ring-[3px]",
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink bg-foreground h-4 w-px duration-1000" />
        </div>
      )}
    </div>
  );
}

const InputOTPSlot = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div"> & {
  index: number;
}, "ref">>(
  (props, ref) => InputOTPSlotBase({ ...props, ref } as any),
);
InputOTPSlot.displayName = "InputOTPSlot";

function InputOTPSeparatorBase({ ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <MinusIcon />
    </div>
  );
}

const InputOTPSeparator = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => InputOTPSeparatorBase({ ...props, ref } as any),
);
InputOTPSeparator.displayName = "InputOTPSeparator";

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
