import { useState, type SubmitEvent, type ReactElement } from "react";
import useAuth from "../context/useAuth";
import { Link, useNavigate } from "react-router-dom";

const Login = (): ReactElement => {
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (
    e: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    setError("");
    try {
      setSubmitting(true);
      await loginUser({ email, password });
      navigate("/dashboard");
    } catch {
      setError("Unable to log in. Please check your email and password");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Welcome Back
          </h1>
          <p>Sign in to continue to your notes.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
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
              autoComplete="current-password"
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
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-7 text-center text-sm text-stone-500">
          Don't have an account?
          <Link
            to="/signup"
            tabIndex={submitting ? -1:undefined}
            className={`font-medium text-indigo-600 hover:text-indigo-700 ${submitting ? "pointer-events-none opacity-50" :""}`}
            aria-disabled={submitting}
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
