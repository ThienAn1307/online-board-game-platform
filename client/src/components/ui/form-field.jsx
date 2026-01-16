import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const FormField = React.forwardRef(
  ({ label, error, className, id, ...props }, ref) => {
    return (
      <div className={cn("grid gap-2", className)}>
        {label && <Label htmlFor={id}>{label}</Label>}
        <Input
          id={id}
          ref={ref}
          className={cn(error && "border-red-500 focus-visible:ring-red-500")}
          {...props}
        />
        {error && <p className="text-sm text-red-500">{error.message}</p>}
      </div>
    );
  }
);
FormField.displayName = "FormField";

export { FormField };
