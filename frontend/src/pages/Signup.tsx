import { useState, type SubmitEvent, type ReactElement } from "react";
import useAuth from "../context/useAuth";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Signup = (): ReactElement => {
  const { signupUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (
    e: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    try {
      setSubmitting(true);
      await signupUser({ name, email, password });
      navigate("/dashboard");
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        const message = err.response?.data?.message;

        setError(
          typeof message === "string"
            ? message
            : "Unable to create your account. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Create an Account
          </h1>
          <p>Get started and keep your notes organized.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-stone-700"
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              required
              className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-stone-700"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="mail@example.com"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-2 mt-2 block text-sm font-medium text-stone-700"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Enter your password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <p className="mt-1.5 text-xs text-stone-500">
              At least 8 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 mt-2 block text-sm font-medium text-stone-700"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError("");
              }}
              placeholder="Enter your password again"
              autoComplete="new-password"
              required
              className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-5 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-7 text-center text-sm text-stone-500">
          Already have an account?{" "}
          {submitting ? (
            <span className="font-medium text-indigo-600 opacity-50">Sign in</span>
          ):(<Link
            to="/login"            
            className="font-medium text-indigo-600 hover:text-indigo-700"
          
          >
            Sign in
          </Link>)}
          
        </p>
      </div>
    </div>
  );
};

export default Signup;
