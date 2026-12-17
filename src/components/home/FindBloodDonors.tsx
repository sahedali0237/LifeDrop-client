"use client";

import { FaHeart, FaSearch } from "react-icons/fa";
import { cn } from "@/lib/utils";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

const DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const;

const DISTRICTS = [
  "Dhaka",
  "Gazipur",
  "Narayanganj",
  "Chattogram",
  "Cumilla",
  "Noakhali",
  "Rajshahi",
  "Bogura",
  "Khulna",
  "Jashore",
  "Barishal",
  "Patuakhali",
  "Sylhet",
  "Moulvibazar",
  "Rangpur",
  "Dinajpur",
  "Mymensingh",
  "Jamalpur",
] as const;

function handleSubmit(event: React.FormEvent) {
  event.preventDefault();
  // TODO: Wire up donor search backend integration (out of scope for this section).
}

export default function FindBloodDonors() {
  return (
    <section className="w-full bg-white font-poppins text-[#140a0c] py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight">
            Find Blood Donors
          </h2>
          <p className="mt-4 text-lg lg:text-xl text-[#5b5154] leading-relaxed">
            Find compatible blood donors near you. Your search could help save
            someone&apos;s life.
          </p>
        </div>

        {/* Search form card */}
        <div className="mt-12 lg:mt-16">
          <div
            className={cn(
              "rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.10)] p-6 sm:p-8",
              "dark:border-white/10 dark:bg-[#0b0f1a]",
            )}
          >
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-end"
            >
              <div className="lg:col-span-3">
                <label
                  htmlFor="blood-group"
                  className="mb-2 block text-sm font-semibold text-[#140a0c] dark:text-white"
                >
                  Blood Group
                </label>
                <select
                  id="blood-group"
                  name="bloodGroup"
                  defaultValue=""
                  className={cn(
                    "w-full rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-sm text-[#140a0c] shadow-sm transition-colors duration-200 appearance-auto",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/50 focus-visible:border-[#e4002b]",
                    "hover:border-[#e4002b]/60",
                    "dark:border-white/10 dark:bg-[#0b0f1a] dark:text-white dark:hover:border-white/30",
                  )}
                >
                  <option value="" disabled hidden>
                    Select Blood Group
                  </option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="division"
                  className="mb-2 block text-sm font-semibold text-[#140a0c] dark:text-white"
                >
                  Division
                </label>
                <select
                  id="division"
                  name="division"
                  defaultValue=""
                  className={cn(
                    "w-full rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-sm text-[#140a0c] shadow-sm transition-colors duration-200 appearance-auto",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/50 focus-visible:border-[#e4002b]",
                    "hover:border-[#e4002b]/60",
                    "dark:border-white/10 dark:bg-[#0b0f1a] dark:text-white dark:hover:border-white/30",
                  )}
                >
                  <option value="" disabled hidden>
                    Select Division
                  </option>
                  {DIVISIONS.map((division) => (
                    <option key={division} value={division}>
                      {division}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="district"
                  className="mb-2 block text-sm font-semibold text-[#140a0c] dark:text-white"
                >
                  District
                </label>
                <select
                  id="district"
                  name="district"
                  defaultValue=""
                  className={cn(
                    "w-full rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 text-sm text-[#140a0c] shadow-sm transition-colors duration-200 appearance-auto",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/50 focus-visible:border-[#e4002b]",
                    "hover:border-[#e4002b]/60",
                    "dark:border-white/10 dark:bg-[#0b0f1a] dark:text-white dark:hover:border-white/30",
                  )}
                >
                  <option value="" disabled hidden>
                    Select District
                  </option>
                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <button
                  type="submit"
                  className={cn(
                    "w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#e4002b] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#c50024] transition-colors duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/60",
                  )}
                >
                  <FaSearch size={17} aria-hidden="true" />
                  Search Donors
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Subtle emergency message */}
        <div
          className={cn(
            "mt-10 lg:mt-14 inline-flex items-center gap-3 rounded-xl border border-[#e4002b]/20 bg-[#e4002b]/5 px-6 py-5",
            "dark:border-[#e4002b]/30 dark:bg-[#e4002b]/10",
          )}
        >
          <FaHeart size={17} className="shrink-0 text-[#e4002b]" aria-hidden="true" />
          <p className="text-sm font-medium text-[#140a0c] leading-relaxed dark:text-white">
            Every second matters. Help someone get the blood they need.
          </p>
        </div>
      </div>
    </section>
  );
}
