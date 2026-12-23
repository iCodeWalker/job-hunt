import Image from "next/image";
import dashboardDemo from "@/public/images/dashboard-demo.png";

import { CallToAction } from "@/components/homepage/CallToAction";

export function Hero({ href }: { href?: "/login" | "/dashboard" }): React.JSX.Element {
  return (
    <>
      <section className="landing-glow flex min-h-[418px] flex-col items-center justify-center gap-5 px-4 py-12 text-center">
        <h1 className="text-[clamp(1.5rem,8vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.05em] text-text-black sm:text-[clamp(2.25rem,5.2vw,4rem)]">
          Job hunting is hard.<br />Your tools shouldn’t be.
        </h1>
        <p className="max-w-[620px] tracking-[-0.01em] text-pretty text-text-secondary sm:text-lg sm:leading-[30px]">
          Stop applying blind. JobHunt finds the jobs, researches the companies, and gives you everything you need to stand out.
        </p>
        <CallToAction href={href} placement="hero" />
      </section>
      <div className="border-y border-border-light bg-preview px-[3.2%] pt-[2.1%] pb-[1.15%]">
        <Image src={dashboardDemo} alt="JobHunt dashboard showing recent activity, job matches and company research" width={1197} height={604} sizes="(max-width: 1280px) 94vw, 1197px" className="w-full" />
      </div>
    </>
  );
}
