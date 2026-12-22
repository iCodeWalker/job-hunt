import Image from "next/image";

export function Testimonial(): React.JSX.Element {
  return (
    <figure className="flex flex-col items-center gap-5 border-b border-border-light px-5 py-14 text-center">
      <p className="text-sm font-medium tracking-wider text-accent-dark uppercase">Success Stories</p>
      <blockquote className="max-w-[860px] text-pretty text-xl leading-[1.47] font-medium tracking-[-0.018em] sm:text-[30px]">
        “I used to spend my evenings copy-pasting resumes. Now I open my dashboard to see interviews waiting. It feels like cheating. Had 3 offers on the table simultaneously.”
      </blockquote>
      <figcaption className="flex items-center gap-2 text-left">
        <Image src="/images/user-icon.png" width={48} height={48} alt="" />
        <div>
          <p className="font-semibold text-text-black">Tom Wilson</p>
          <p className="mt-1 text-sm text-text-secondary">Junior Developer</p>
        </div>
      </figcaption>
    </figure>
  );
}
