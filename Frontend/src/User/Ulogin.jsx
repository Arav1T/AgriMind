import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Leaf, ShieldCheck, Sprout, CloudSun } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { Input, Label } from "../Components/ui/Input";
import { Button } from "../Components/ui/Button";
import api, { legacyApi } from "../services/api";
import { useAuthStore } from "../store";

const Ulogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      const data = res.data.data;

      setAuth(data);

      toast.success("Login successful");

      navigate(data.user.role === "buyer" ? "/uproducts" : "/dashboard");
    } catch {
      try {
        const legacy = await legacyApi.post("/ulogin", {
          email,
          password,
        });

        if (legacy.data.Status === "Success") {
          localStorage.setItem(
            "user",
            JSON.stringify(legacy.data.user)
          );

          if (legacy.data.tokens) {
            setAuth({
              user: legacy.data.user,
              ...legacy.data.tokens,
            });
          }

          toast.success("Login successful");
          navigate("/dashboard");
        } else {
          toast.error("Wrong credentials");
        }
      } catch {
        toast.error("Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />

      <div className="h-screen w-screen overflow-hidden bg-slate-100">
        <div className="flex h-full w-full">

          {/* LEFT PANEL */}

          <div
            className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1600&q=80')",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-green-950/80 via-green-800/70 to-green-600/60" />

            <div className="relative z-10 flex h-full flex-col justify-center px-12 xl:px-20 py-10 text-white">

              <div className="flex items-center gap-4 mb-10">

                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">

                  <Leaf size={32} />

                </div>

                <div>

                  <h1 className="text-4xl font-bold tracking-wide">
                    AgriMind AI
                  </h1>

                  <p className="text-green-100 text-lg">
                    Smart Agriculture Platform
                  </p>

                </div>

              </div>

              <h2 className="text-4xl xl:text-6xl font-bold leading-tight mb-6">

                Grow Smarter.
                <br />
                Farm Better.

              </h2>

              <p className="max-w-xl text-lg leading-8 text-green-100">

                AI-powered crop recommendations, soil health analysis,
                disease detection, weather forecasting and marketplace —
                all in one intelligent farming platform.

              </p>

              <div className="mt-14 space-y-7 text-lg">

                <div className="flex items-center gap-4">

                  <Sprout className="text-green-300" />

                  <span>AI Crop Recommendations</span>

                </div>

                <div className="flex items-center gap-4">

                  <CloudSun className="text-yellow-300" />

                  <span>Live Weather Intelligence</span>

                </div>

                <div className="flex items-center gap-4">

                  <ShieldCheck className="text-green-300" />

                  <span>Secure Farmer Dashboard</span>

                </div>

              </div>

            </div>

          </div>

          {/* RIGHT PANEL */}

          <div className="flex w-full lg:w-1/2 items-center justify-center overflow-y-auto p-6">

            <div className="w-full max-w-md">

              <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl xl:p-10">

                <div className="mb-8 text-center">

                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">

                    <Leaf className="text-green-600" size={30} />

                  </div>

                  <h2 className="text-3xl font-bold text-slate-800">

                    Welcome Back

                  </h2>

                  <p className="mt-2 text-slate-500">

                    Login to continue to AgriMind AI

                  </p>

                </div>

                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >

                  <div>

                    <Label>Email Address</Label>

                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                  </div>

                  <div>

                    <Label>Password</Label>

                    <Input
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                  </div>

                  <Button
                    type="submit"
                    loading={loading}
                    className="h-12 w-full bg-green-600 text-white hover:bg-green-700"
                  >
                    Login
                  </Button>

                  <div className="text-center text-sm text-slate-500">

                    Don't have an account?{" "}

                    <button
                      type="button"
                      onClick={() => navigate("/usignup")}
                      className="font-semibold text-green-600 transition hover:text-green-700 hover:underline"
                    >
                      Create Account
                    </button>

                  </div>

                </form>

              </div>

            </div>

          </div>

        </div>

      </div>
    </>
  );
};

export default Ulogin;