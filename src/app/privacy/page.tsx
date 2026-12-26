"use client";

const privacySections = [
  {
    title: "Information We Collect",
    content:
      "When you use LifeDrop, we collect information you provide to create and manage your account. This may include your name, email address, phone number, profile image, blood group, district, and upazila.",
  },
  {
    title: "Account and Profile Information",
    content:
      "Your profile helps other members understand your blood donation availability and connect with you when help is needed. You are responsible for keeping your account information accurate and up to date.",
  },
  {
    title: "Blood Donation and Request Information",
    content:
      "When you create a blood donation request, we collect relevant details such as the required blood group, location, hospital information, donation date, and request status. This information helps donors and volunteers coordinate donation activities.",
  },
  {
    title: "How We Use Your Information",
    content:
      "We use collected information to operate LifeDrop, manage user accounts, display blood donation requests, connect donors with people in need, provide platform support, improve our services, and maintain platform security.",
  },
  {
    title: "Information Sharing",
    content:
      "Certain profile and donation request information may be visible to other platform members to facilitate blood donation. We do not intend to sell your personal information. We may disclose information when required by law or when necessary to protect the safety and rights of users.",
  },
  {
    title: "Payment and Donation Processing",
    content:
      "LifeDrop may use third-party payment providers such as Stripe to process financial contributions. Payment information is handled according to the payment provider's privacy and security practices. Please review their policies before making a transaction.",
  },
  {
    title: "Third-Party Services",
    content:
      "LifeDrop may rely on third-party services for authentication, payment processing, image hosting, and other platform features. These providers may process relevant information according to their own privacy policies and terms.",
  },
  {
    title: "Data Security",
    content:
      "We take reasonable measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no online platform or electronic storage method can guarantee complete security.",
  },
  {
    title: "Data Retention",
    content:
      "We retain personal information for as long as necessary to provide our services, maintain account records, fulfill legitimate operational requirements, and comply with applicable legal obligations.",
  },
  {
    title: "Your Privacy Rights",
    content:
      "You may request access to, correction of, or deletion of your personal information. If you have questions or concerns about how your information is handled, you can contact the LifeDrop team.",
  },
  {
    title: "Children's Privacy",
    content:
      "LifeDrop is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware of such collection, we will take appropriate steps to address it.",
  },
  {
    title: "Changes to This Privacy Policy",
    content:
      "We may update this Privacy Policy as LifeDrop evolves. Any changes will be published on this page. We encourage users to review this policy periodically.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-5xl">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            LifeDrop · Privacy Center
          </span>

          <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Your Privacy Matters
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            Trust is at the heart of every donation. Learn how LifeDrop
            collects, uses, and protects your information while helping people
            connect through blood donation.
          </p>

          <div className="mx-auto mt-8 h-1 w-20 rounded-full bg-red-500" />
        </div>

        {/* Introduction */}
        <div className="mb-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="mb-3 text-xl font-semibold text-foreground">
            Welcome to LifeDrop
          </h2>

          <p className="leading-8 text-muted-foreground">
            This Privacy Policy explains how LifeDrop handles your personal
            information when you access or use our platform. By using LifeDrop,
            you acknowledge the practices described in this policy.
          </p>
        </div>

        {/* Privacy Sections */}
        <div className="space-y-5">
          {privacySections.map((section, index) => (
            <section
              key={section.title}
              className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-red-200 dark:hover:border-red-900/60 sm:p-8"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-sm font-bold text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="mb-3 text-lg font-semibold text-foreground sm:text-xl">
                    {section.title}
                  </h2>

                  <p className="text-sm leading-8 text-muted-foreground sm:text-base">
                    {section.content}
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Contact Section */}
        <div className="mt-10 overflow-hidden rounded-2xl bg-linear-to-br from-red-600 to-rose-700 p-7 text-white sm:p-10">
          <h2 className="mb-3 text-2xl font-bold">
            Have Questions About Your Privacy?
          </h2>

          <p className="mb-6 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
            Your trust means everything to us. If you have questions, concerns,
            or requests regarding your personal information, please get in touch
            with the LifeDrop team.
          </p>

          <p className="text-sm font-medium text-white/90">
            LifeDrop — Every Drop Can Save a Life.
          </p>
        </div>
      </div>
    </main>
  );
}
