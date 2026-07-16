import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Leaf,
  ShieldCheck,
  Sprout,
  CloudSun,
} from "lucide-react";

const Usignup = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    axios
      .post("http://localhost:7000/usignup", {
        name,
        email,
        password,
      })
      .then(() => {
        alert("Account Created Successfully");
        navigate("/ulogin");
      })
      .catch((err) => {
        console.log(err);
        alert("Failed to create account");
      });
  };

  return (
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
              Join the Future
              <br />
              of Smart Farming
            </h2>

            <p className="max-w-xl text-lg leading-8 text-green-100">
              Create your account and unlock AI-powered crop
              recommendations, soil analysis, disease detection,
              weather intelligence, and a smart agriculture marketplace.
            </p>

            <div className="mt-14 space-y-7 text-lg">

              <div className="flex items-center gap-4">
                <Sprout className="text-green-300" />
                <span>Smart Crop Recommendations</span>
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
                  Create Account
                </h2>

                <p className="mt-2 text-slate-500">
                  Join AgriMind AI and start smart farming today.
                </p>

              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-6"
              >

                <div>

                  <label className="block mb-2 text-sm font-medium">
                    Full Name
                  </label>

                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-200"
                  />

                </div>

                <div>

                  <label className="block mb-2 text-sm font-medium">
                    Email Address
                  </label>

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-200"
                  />

                </div>

                <div>

                  <label className="block mb-2 text-sm font-medium">
                    Password
                  </label>

                  <input
                    type="password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-200"
                  />

                </div>

                <button
                  type="submit"
                  className="h-12 w-full rounded-xl bg-green-600 font-semibold text-white transition hover:bg-green-700"
                >
                  Create Account
                </button>

                <div className="text-center text-sm text-slate-500">

                  Already have an account?{" "}

                  <button
                    type="button"
                    onClick={() => navigate("/ulogin")}
                    className="font-semibold text-green-600 transition hover:text-green-700 hover:underline"
                  >
                    Login
                  </button>

                </div>

              </form>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Usignup;