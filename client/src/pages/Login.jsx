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

const loginSchema = z.object({
  identifier: z
    .string()
    .min(3, { message: "Email or Username must be at least 3 characters" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const isEmail = data.identifier.includes("@");
      const payload = isEmail
        ? { email: data.identifier, password: data.password }
        : { username: data.identifier, password: data.password };

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMessage = result.error || "Login failed";

        // Handle invalid credentials
        if (
          errorMessage === "Invalid credentials" ||
          errorMessage.toLowerCase().includes("invalid") ||
          errorMessage.toLowerCase().includes("incorrect")
        ) {
          setError("identifier", {
            type: "server",
            message: "Invalid username/email or password",
          });
          setError("password", {
            type: "server",
            message: "Invalid username/email or password",
          });
          toast.error("Invalid username/email or password. Please try again.");
          return;
        }

        // Handle account not found
        if (
          errorMessage.toLowerCase().includes("not found") ||
          errorMessage.toLowerCase().includes("does not exist")
        ) {
          setError("identifier", {
            type: "server",
            message: "Account not found",
          });
          toast.error("Account not found. Please check your credentials.");
          return;
        }

        // Handle account inactive/locked
        if (
          errorMessage.toLowerCase().includes("inactive") ||
          errorMessage.toLowerCase().includes("locked") ||
          errorMessage.toLowerCase().includes("disabled")
        ) {
          toast.error(
            "Your account is inactive or locked. Please contact support.",
          );
          return;
        }

        // Generic error
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }

      // Save token and user info
      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));

      toast.success("Logged in successfully");
      navigate("/");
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
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="grid gap-4">
            <FormField
              id="identifier"
              label="Username"
              type="text"
              placeholder="Enter your username"
              error={errors.identifier}
              {...register("identifier")}
            />
            <FormField
              id="password"
              label="Password"
              type="password"
              placeholder="********"
              error={errors.password}
              {...register("password")}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button
              className="w-full disabled:opacity-50 mt-8"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
            <div className="text-sm text-center text-slate-500">
              Don't have an account?{" "}
              <Link to={routes.register} className="underline text-primary">
                Sign up
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
