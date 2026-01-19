import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Component to display password requirements with visual feedback
 */
export function PasswordRequirements({ password = "" }) {
  const requirements = [
    {
      label: "At least 8 characters",
      test: (pwd) => pwd.length >= 8,
    },
    {
      label: "One uppercase letter (A-Z)",
      test: (pwd) => /[A-Z]/.test(pwd),
    },
    {
      label: "One lowercase letter (a-z)",
      test: (pwd) => /[a-z]/.test(pwd),
    },
    {
      label: "One number (0-9)",
      test: (pwd) => /\d/.test(pwd),
    },
    {
      label: "One special character (@$!%*?&)",
      test: (pwd) => /[@$!%*?&]/.test(pwd),
    },
  ];

  return (
    <div className="text-xs space-y-1.5 -mt-2 pl-1">
      <p className="text-muted-foreground font-medium mb-2">Password must include:</p>
      <ul className="space-y-1">
        {requirements.map((req, index) => {
          const isMet = req.test(password);
          return (
            <li
              key={index}
              className={cn(
                "flex items-center gap-2 transition-colors",
                isMet ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
              )}
            >
              {isMet ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <X className="h-3.5 w-3.5 shrink-0 opacity-50" />
              )}
              <span className={cn(isMet && "font-medium")}>{req.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
