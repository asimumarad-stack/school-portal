import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col md:flex-row">
      {/* Brand panel — hidden on small screens, shown from md up */}
      <div
        className="hidden md:flex md:w-[42%] lg:w-[38%] flex-col justify-between p-10 lg:p-14 text-white relative overflow-hidden bg-chalk-dark"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 64px), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 64px)",
        }}
      >
        <div>
          <span className="font-serif text-2xl tracking-tight">Greenwood</span>
        </div>
        <div className="max-w-xs">
          <p className="font-serif text-3xl lg:text-4xl leading-snug">
            Classes, grades and family updates, in one gradebook.
          </p>
          <p className="mt-4 text-white/70 text-sm leading-relaxed">
            Sign in with the account your school administrator set up for you.
          </p>
        </div>
        <p className="text-xs text-white/50">Greenwood School Platform</p>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-10 md:hidden">
            <span className="font-serif text-xl text-chalk-dark">Greenwood</span>
          </div>

          <h1 className="font-serif text-2xl text-ink mb-1.5">Sign in</h1>
          <p className="text-sm text-ink/60 mb-8">
            Enter your email and password to reach your dashboard.
          </p>

          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
