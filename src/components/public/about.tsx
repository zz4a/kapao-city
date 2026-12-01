import { CloudImage } from "@/components/ui/cloud-image";
import type { PublicImage } from "./hero";

export function About({ title, body, image }: { title: string; body: string; image?: PublicImage }) {
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <section id="tentang" className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 md:grid-cols-12 md:gap-10 lg:py-36">
      <div className="md:col-span-7">
        <h2 data-split className="text-[clamp(2.2rem,5.5vw,4.5rem)] font-extrabold">
          {title}
        </h2>
        <div className="mt-8 max-w-[34rem] space-y-5 text-[1.05rem] text-muted">
          {paragraphs.map((p, i) => (
            <p key={i} data-reveal>
              {p}
            </p>
          ))}
        </div>
      </div>
      {image && (
        <div className="md:col-span-5 md:pt-24">
          <div data-clip className="relative aspect-[4/5] overflow-hidden rounded-[28px_28px_120px_28px] bg-elevated">
            <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
              <CloudImage src={image.url} alt={image.title ?? image.caption ?? ""} sizes="(min-width: 768px) 40vw, 100vw" focalX={image.focalX} focalY={image.focalY} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
