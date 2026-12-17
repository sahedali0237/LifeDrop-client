import { FaUsers, FaBolt, FaHeadset } from "react-icons/fa";
import { MdVerifiedUser } from "react-icons/md";

interface FeatureItem {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FEATURES: ReadonlyArray<FeatureItem> = [
  {
    icon: <FaUsers size={21} />,
    title: "Multiple User Roles",
    description: "Admin, Donor & Volunteer",
  },
  {
    icon: <MdVerifiedUser size={22} />,
    title: "Secure & Trusted",
    description: "Your information stays protected",
  },
  {
    icon: <FaBolt size={20} />,
    title: "Quick & Simple",
    description: "Find donors without the hassle",
  },
  {
    icon: <FaHeadset size={21} />,
    title: "Always Here to Help",
    description: "Support whenever you need it",
  },
];

export default function FeatureStrip() {
  return (
    <div className="relative z-20 mx-auto w-full max-w-295 px-4 sm:px-6 lg:px-8">
      <div className="absolute -bottom-57.5 left-1/2 w-full -translate-x-1/2">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.10)] dark:border-white/10 dark:bg-[#0b0f1a] dark:shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
          <div className="grid grid-cols-1 divide-y divide-slate-200/80 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 dark:divide-white/10">
            {FEATURES.map((feature, index) => (
              <div
                key={feature.title}
                className="group flex items-center gap-4 px-5 py-5 transition-colors duration-300 hover:bg-slate-50 sm:px-6 lg:py-7 dark:hover:bg-white/3"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#e4002b]/10 text-[#e4002b] transition-all duration-300 group-hover:bg-[#e4002b] group-hover:text-white group-hover:shadow-lg group-hover:shadow-[#e4002b]/20">
                  {feature.icon}
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 sm:text-[15px] dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
