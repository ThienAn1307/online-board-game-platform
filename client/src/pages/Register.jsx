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
import { toast } from "sonner";
import { routes } from "@/routes";

const registerSchema = z
  .object({
    email: z.string().email({ message: "Invalid email address" }),
    username: z
      .string()
      .min(3, { message: "Username must be at least 3 characters" }),
    display_name: z.string().optional(),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters" }),
    confirmPassword: z
      .string()
      .min(6, { message: "Current Password must be at least 6 characters" }),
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
          display_name: data.display_name,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMessage = result.error || "Registration failed";

        if (errorMessage === "Email already registered") {
          setError("email", { type: "server", message: errorMessage });
          return;
        }

        if (errorMessage === "Username already taken") {
          setError("username", { type: "server", message: errorMessage });
          return;
        }

        throw new Error(errorMessage);
      }

      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-950 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Create an account</CardTitle>
          <CardDescription>
            Enter your email below to create your account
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
              className="w-full disabled:opacity-50 mt-8"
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
