import Link from "next/link";
import { FaTint, FaHeart, FaArrowRight } from "react-icons/fa";
import FeatureStrip from "./FeatureStrip";

export default function Hero() {
  return (
    <section className="relative w-full font-poppins text-[#140a0c] bg-[url('/Heartbeat-Banner.png')] bg-cover bg-right bg-no-repeat">
      {/* Min height keeps the blood drop / hand on the right visible; content stays left-aligned. */}
      <div className="relative min-h-160 lg:min-h-180 flex flex-col justify-center px-4 sm:px-6 lg:px-8 pb-20 lg:pb-32">
        <div className="max-w-140 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e4002b]/20 bg-[#e4002b]/10 text-[#e4002b] text-[0.75rem] font-semibold leading-none">
            <FaTint size={14} aria-hidden="true" />
            Blood Donation Platform
          </div>

          <h1 className="mt-5 text-5xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
            Every Drop Can Save a <span className="text-[#e4002b]">Life.</span>
          </h1>

          <p className="mt-6 text-lg lg:text-xl text-[#5b5154] leading-relaxed">
            Connecting donors, hospitals, and volunteers to save lives — one
            drop at a time.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-[#e4002b] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#c50024] transition-colors"
            >
              Donate Blood <FaArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/donation-requests"
              className="inline-flex items-center gap-2 rounded-lg border border-[#e4002b] bg-transparent px-6 py-3 text-sm font-semibold text-[#e4002b] shadow-sm hover:bg-[#e4002b] hover:text-white transition-colors"
            >
              Request Blood
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-2 text-sm font-semibold text-[#140a0c]">
            <div className="flex -space-x-1.5">
              {["A", "R", "M"].map((initial) => (
                <div
                  key={initial}
                  className="size-7 rounded-full border border-white/60 bg-[#140a0c] flex items-center justify-center text-[0.7rem] shadow-sm text-white"
                >
                  {initial}
                </div>
              ))}
            </div>
            <span className="ml-2">
              Join <span className="text-[#e4002b]">Us And Give</span> Kind
              Hearts <FaHeart size={15} aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="hidden md:block absolute right-8 top-1/4 -translate-y-1/4 z-10">
          <p className="font-caveat text-4xl lg:text-5xl italic text-[#140a0c] border-b-2 border-b-[#e4002b] pb-1 -rotate-6">
            Give Blood. Give Hope.
          </p>
        </div>

        {/* Overlaps the bottom of the hero (parent is relative) */}
        <FeatureStrip />
      </div>
    </section>
  );
}
