import { Suspense } from "react";
import { getCurrentUser } from "@/lib/supabase-server";
import { CallToAction } from "@/components/homepage/CallToAction";
import { FeaturePanel } from "@/components/homepage/FeaturePanel";
import { Hero } from "@/components/homepage/Hero";
import { Testimonial } from "@/components/homepage/Testimonial";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function Home(): React.JSX.Element {
  return (
    <Suspense fallback={<Landing />}>
      <SessionLanding />
    </Suspense>
  );
}

async function SessionLanding() {
  const user = await getCurrentUser();
  return <Landing href={user ? "/dashboard" : "/login"} />;
}

function Landing({ href }: { href?: "/dashboard" | "/login" }) {
  return (
    <div className="landing min-h-screen bg-surface text-text-slate">
      <Navbar href={href} />
      <div className="mx-auto mt-8 max-w-[1280px] border-x border-t border-border-light sm:mt-[60px]">
        <main>
          <Hero href={href} />
          <div className="h-10 sm:h-[72px]" />
          <FeaturePanel variant="search" />
          <div className="landing-divider" />
          <FeaturePanel variant="matching" />
          <div className="landing-divider" />
          <Testimonial />
          <div className="landing-divider" />
          <section className="landing-glow flex min-h-[410px] flex-col items-center justify-center gap-7 border-y border-border-light bg-background px-5 py-12 text-center">
            <h2 className="max-w-[780px] text-pretty text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.045em]">
              Your next job search can feel a lot less overwhelming
            </h2>
            <p className="sm:text-lg">Set up your profile, upload your resume, and start finding matches in minutes.</p>
            <CallToAction href={href} placement="closing" />
          </section>
          <div className="landing-divider" />
        </main>
        <Footer />
      </div>
    </div>
  );
}
