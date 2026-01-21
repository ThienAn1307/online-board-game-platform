import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Check, X, Loader2 } from "lucide-react";

const FormField = React.forwardRef(
  ({ label, error, className, id, type, validationStatus, helperText, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

    // Determine icon to show based on validation status
    const ValidationIcon = () => {
      if (!validationStatus || isPassword) return null;

      switch (validationStatus) {
        case "loading":
          return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
        case "valid":
          return <Check className="h-4 w-4 text-green-500" />;
        case "invalid":
          return <X className="h-4 w-4 text-red-500" />;
        default:
          return null;
      }
    };

    const hasValidationIcon = validationStatus && !isPassword;
    const hasPasswordToggle = isPassword;

    return (
      <div className={cn("grid gap-2", className)}>
        {label && <Label htmlFor={id}>{label}</Label>}
        <div className="relative">
          <Input
            id={id}
            type={inputType}
            ref={ref}
            className={cn(
              error && "border-red-500 focus-visible:ring-red-500",
              validationStatus === "valid" && "border-green-500 focus-visible:ring-green-500",
              (hasPasswordToggle || hasValidationIcon) && "pr-10"
            )}
            {...props}
          />
          {hasPasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}
          {hasValidationIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <ValidationIcon />
            </div>
          )}
        </div>
        {helperText && !error && (
          <p className="text-xs text-muted-foreground">{helperText}</p>
        )}
        {error && <p className="text-sm text-red-500">{error.message}</p>}
      </div>
    );
  }
);
FormField.displayName = "FormField";

export { FormField };
