import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { toast, Toaster } from "sonner";
import { routes } from "@/routes";

const registerSchema = z
  .object({
    email: z.string().email({ message: "Invalid email address" }),
    username: z
      .string()
      .min(3, { message: "Username must be at least 3 characters" })
      .max(50, { message: "Username must be at most 50 characters" })
      .regex(/^[a-zA-Z0-9_-]+$/, {
        message: "Username can only contain letters, numbers, _ and -",
      }),
    display_name: z
      .string()
      .max(100, { message: "Display name must be at most 100 characters" })
      .optional(),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        {
          message:
            "Password must include uppercase, lowercase, number, and special character (@$!%*?&)",
        },
      ),
    confirmPassword: z
      .string()
      .min(8, { message: "Confirm Password must be at least 8 characters" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: data.email,
          username: data.username,
          password: data.password,
          password_confirmation: data.confirmPassword,
          display_name: data.display_name,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        // Handle validation errors from server
        if (result.details && Array.isArray(result.details)) {
          result.details.forEach((err) => {
            if (err.field) {
              setError(
                err.field === "password_confirmation"
                  ? "confirmPassword"
                  : err.field,
                {
                  type: "server",
                  message: err.message,
                },
              );
            }
          });
          toast.error("Please check the form for errors");
          return;
        }

        const errorMessage = result.error || "Registration failed";

        if (
          errorMessage === "Email already registered" ||
          errorMessage.includes("Email")
        ) {
          setError("email", { type: "server", message: errorMessage });
          toast.error(errorMessage);
          return;
        }

        if (
          errorMessage === "Username already taken" ||
          errorMessage.includes("Username")
        ) {
          setError("username", { type: "server", message: errorMessage });
          toast.error(errorMessage);
          return;
        }

        throw new Error(errorMessage);
      }

      toast.success("Account created successfully! You can now login.");
      navigate("/auth/login");
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-950 p-4 relative">
      {/* Theme Toggle - Top Right */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Toaster position="top-center" />

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Create an account</CardTitle>
          <CardDescription>
            Enter your details below to create your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="grid gap-4">
            <FormField
              id="email"
              label="Email"
              type="email"
              placeholder="user@example.com"
              error={errors.email}
              {...register("email")}
            />
            <FormField
              id="username"
              label="Username"
              placeholder="username123"
              error={errors.username}
              {...register("username")}
            />
            <FormField
              id="display_name"
              label="Display Name (Optional)"
              placeholder="John Doe"
              error={errors.display_name}
              {...register("display_name")}
            />
            <FormField
              id="password"
              label="Password"
              type="password"
              error={errors.password}
              {...register("password")}
            />
            <FormField
              id="confirmPassword"
              label="Confirm Password"
              type="password"
              error={errors.confirmPassword}
              {...register("confirmPassword")}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button
              className="w-full disabled:opacity-50 mt-4"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>
            <div className="text-sm text-center text-slate-500">
              Already have an account?{" "}
              <Link to={routes.login} className="underline text-primary">
                Login
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
