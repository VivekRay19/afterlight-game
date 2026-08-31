"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSignup = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const {
      data,
      error: signupError,
    } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (signupError) {
      setError(signupError.message);
      setLoading(false);
      return;
    }

    /*
     * If Supabase requires email confirmation,
     * the user may not have a session yet.
     */

    if (!data.session) {
      setMessage(
        "Account created. Check your email to verify your account."
      );

      setLoading(false);
      return;
    }

    /*
     * Account successfully created and logged in.
     */

    router.push("/chapter1");

    router.refresh();
  };

  return (
    <main className="signup-screen">

      <div className="signup-background" />

      <div className="signup-overlay" />

      <div className="signup-panel">

        {/* HEADER */}

        <div className="signup-header">

          <p className="signup-classification">
            EMERGENCY SURVIVAL AUTHORITY
          </p>

          <h1>
            AFTERLIGHT
          </h1>

          <div className="signup-line" />

          <p className="signup-title">
            SURVIVOR ACCOUNT
          </p>

        </div>

        {/* FORM */}

        <form
          className="signup-form"
          onSubmit={handleSignup}
        >

          <label>
            EMAIL

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Enter your email"
              autoComplete="email"
              required
            />

          </label>

          <label>
            PASSWORD

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Create a password"
              autoComplete="new-password"
              required
            />

          </label>

          {/* ERROR */}

          {error && (
            <div className="signup-error">
              {error}
            </div>
          )}

          {/* SUCCESS */}

          {message && (
            <div className="signup-message">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="signup-button"
            disabled={loading}
          >
            {loading
              ? "CREATING ACCOUNT..."
              : "CREATE ACCOUNT"}
          </button>

        </form>

        {/* LOGIN */}

        <div className="signup-footer">

          <span>
            ALREADY A SURVIVOR?
          </span>

          <button
            type="button"
            onClick={() =>
              router.push("/login")
            }
          >
            LOGIN
          </button>

        </div>

        <p className="signup-warning">
          YOUR ACCOUNT WILL BE SECURED BY THE
          NATIONAL SURVIVOR AUTHORITY
        </p>

      </div>

    </main>
  );
}