import Link from "next/link";
import {
  FaClock,
  FaMapPin,
  FaUser,
  FaTint,
  FaExclamationTriangle,
  FaHospital,
} from "react-icons/fa";
import { cn } from "@/lib/utils";

const REQUEST_STATUS = {
  PENDING: "pending",
  INPROGRESS: "inprogress",
  DONE: "done",
  CANCELED: "canceled",
} as const;

interface RecentBloodRequest {
  _id?: string;
  recipientName: string;
  hospitalName: string;
  recipientDistrict: string;
  recipientUpazila?: string;
  fullAddress?: string;
  bloodGroup: string;
  donationDate: string | Date;
  units?: number;
  status?: (typeof REQUEST_STATUS)[keyof typeof REQUEST_STATUS];
}

const URGENCY_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  pending: {
    label: "Pending",
    color: "text-[#e4002b] dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-500/10",
    icon: <FaExclamationTriangle size={13} />,
  },
  inprogress: {
    label: "In Progress",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    icon: <FaClock size={13} />,
  },
  done: {
    label: "Fulfilled",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    icon: <FaTint size={13} />,
  },
  canceled: {
    label: "Canceled",
    color: "text-slate-500 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-700/40",
    icon: <FaClock size={13} />,
  },
};

function formatDonationDate(date: string | Date): string {
  try {
    const d = new Date(date);

    if (isNaN(d.getTime())) return "Date not set";

    return d.toLocaleDateString(undefined, {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Date not set";
  }
}

export default function RecentBloodRequests() {
  // Connect the real donation requests API when available.
  const requests: RecentBloodRequest[] = [];

  return (
    <section
      className={cn(
        "w-full py-20 font-poppins transition-colors duration-300 lg:py-32",
        "bg-white text-[#140a0c]",
        "dark:bg-[#080b14] dark:text-white",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#140a0c] transition-colors duration-300 dark:text-white lg:text-4xl">
            Recent Blood Requests
          </h2>

          <p className="mt-4 text-lg leading-relaxed text-[#5b5154] transition-colors duration-300 dark:text-slate-400 lg:text-xl">
            People are waiting for your help. Explore recent blood donation
            requests and make a difference.
          </p>
        </div>

        {/* Requests grid */}
        <div className="mt-12 lg:mt-16">
          {requests.length === 0 ? (
            /* Empty state */
            <div
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl border p-12 text-center shadow-sm transition-all duration-300 sm:p-16",
                "border-slate-200/80 bg-slate-50",
                "dark:border-white/10 dark:bg-[#111827]",
              )}
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-[#e4002b] dark:bg-red-500/10 dark:text-red-400">
                <FaUser size={28} aria-hidden="true" />
              </div>

              <h3 className="text-lg font-semibold text-[#140a0c] dark:text-white">
                No recent blood requests
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#5b5154] dark:text-slate-400">
                There are no active blood donation requests right now. Check
                back later or consider becoming a donor.
              </p>

              <Link
                href="/donation-requests"
                className="mt-6 inline-flex items-center rounded-xl bg-[#e4002b] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#c50024] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/60 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
              >
                Explore Requests
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-8">
              {requests.map((request) => {
                const status =
                  URGENCY_CONFIG[request.status ?? REQUEST_STATUS.PENDING] ??
                  URGENCY_CONFIG.pending;

                return (
                  <article
                    key={request._id || request.recipientName}
                    className={cn(
                      "group rounded-2xl border p-6 shadow-sm transition-all duration-300",
                      "border-slate-200/80 bg-white hover:-translate-y-1 hover:border-red-200 hover:shadow-lg",
                      "dark:border-white/10 dark:bg-[#111827] dark:hover:border-red-500/40 dark:hover:shadow-xl dark:hover:shadow-black/20",
                    )}
                  >
                    {/* Status */}
                    <div className="mb-5 flex items-center justify-between">
                      <span
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold",
                          status.color,
                          status.bg,
                        )}
                      >
                        {status.icon}
                        {status.label}
                      </span>

                      <span className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-[#e4002b] dark:bg-red-500/10 dark:text-red-400">
                        {request.bloodGroup}
                      </span>
                    </div>

                    {/* Request information */}
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <FaUser
                          className="mt-1 shrink-0 text-slate-400 dark:text-slate-500"
                          size={14}
                        />
                        <p className="text-sm font-semibold text-[#140a0c] dark:text-white">
                          {request.recipientName}
                        </p>
                      </div>

                      <div className="flex items-start gap-3">
                        <FaHospital
                          className="mt-1 shrink-0 text-slate-400 dark:text-slate-500"
                          size={14}
                        />
                        <p className="text-sm text-[#5b5154] dark:text-slate-400">
                          {request.hospitalName}
                        </p>
                      </div>

                      <div className="flex items-start gap-3">
                        <FaMapPin
                          className="mt-1 shrink-0 text-slate-400 dark:text-slate-500"
                          size={14}
                        />
                        <p className="text-sm text-[#5b5154] dark:text-slate-400">
                          {request.recipientDistrict}
                          {request.recipientUpazila
                            ? `, ${request.recipientUpazila}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-start gap-3">
                        <FaClock
                          className="mt-1 shrink-0 text-slate-400 dark:text-slate-500"
                          size={14}
                        />
                        <p className="text-sm text-[#5b5154] dark:text-slate-400">
                          Needed by {formatDonationDate(request.donationDate)}
                        </p>
                      </div>

                      {request.units && (
                        <div className="flex items-center gap-3">
                          <FaTint
                            className="shrink-0 text-slate-400 dark:text-slate-500"
                            size={14}
                          />
                          <p className="text-sm text-[#5b5154] dark:text-slate-400">
                            {request.units} unit{request.units !== 1 ? "s" : ""}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Details button */}
                    <div className="mt-6 border-t border-slate-200 pt-4 dark:border-white/10">
                      <Link
                        href={`/donation-requests/${request._id}`}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-[#e4002b] px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#c50024] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/60 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
                      >
                        View Details
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
