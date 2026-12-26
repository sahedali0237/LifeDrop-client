/* Terms page - LifeDrop */

"use client";

const termsSections = [
  {
    title: "Introduction",
    content:
      'Welcome to LifeDrop. These Terms of Service ("Terms") govern your access to and use of the LifeDrop platform. LifeDrop is a blood donation coordination platform designed to connect voluntary blood donors with people who need blood. By accessing or using our platform, you agree to follow these Terms.',
  },
  {
    title: "Account Registration and Eligibility",
    content:
      "You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials and for activities performed through your account. Users must provide truthful profile information, including their name, contact details, blood group, and location where requested.",
  },
  {
    title: "Blood Donation Eligibility",
    content:
      "Creating an account or registering as a donor does not automatically establish medical eligibility to donate blood. Donors must follow the eligibility guidelines and screening procedures of qualified healthcare professionals and authorized blood donation facilities. LifeDrop does not determine whether an individual is medically fit to donate.",
  },
  {
    title: "Blood Donation Requests",
    content:
      "Users must provide accurate and genuine information when creating blood donation requests. This includes the required blood group, hospital or donation location, contact information, and donation details. False, misleading, duplicate, or fraudulent requests are not permitted. LifeDrop reserves the right to review, restrict, or remove suspicious requests.",
  },
  {
    title: "Donor and Volunteer Responsibilities",
    content:
      "Donors and volunteers should communicate respectfully and provide honest information. Confirming a donation request does not guarantee that a donation will take place. Users should update request statuses accurately and communicate any changes or cancellations to the relevant people whenever possible.",
  },
  {
    title: "User Conduct",
    content:
      "You agree to use LifeDrop responsibly and lawfully. You must not impersonate another person, provide misleading information, harass other users, misuse personal contact information, publish fraudulent requests, distribute spam, attempt unauthorized access, or interfere with the platform's operation.",
  },
  {
    title: "Medical Disclaimer",
    content:
      "LifeDrop is a coordination platform, not a hospital, blood bank, healthcare provider, or emergency medical service. Information available through the platform is provided for coordination and general informational purposes only. It must not replace professional medical advice, diagnosis, screening, or treatment. For medical emergencies, contact appropriate emergency services or healthcare facilities.",
  },
  {
    title: "Financial Contributions and Payments",
    content:
      "LifeDrop may allow users to make voluntary financial contributions through supported third-party payment providers, including Stripe. Contributions are subject to the applicable payment provider's terms and conditions. Users must provide accurate payment information. LifeDrop does not authorize fraudulent transactions or misuse of payment services.",
  },
  {
    title: "Platform Availability and Third-Party Services",
    content:
      "We aim to keep LifeDrop accessible and reliable, but we cannot guarantee uninterrupted availability. The platform may depend on third-party services for authentication, payments, image hosting, and other functionality. These services may occasionally experience interruptions or changes outside our control.",
  },
  {
    title: "Account Suspension and Termination",
    content:
      "LifeDrop may restrict, suspend, or terminate accounts that violate these Terms, engage in fraudulent activities, misuse the platform, or create risks for other users. Where reasonably appropriate, we may take action to protect the community and maintain platform integrity.",
  },
  {
    title: "Limitation of Responsibility",
    content:
      "To the extent permitted by applicable law, LifeDrop is not responsible for the independent actions of users, the accuracy of user-submitted donation requests, medical decisions, unsuccessful donation arrangements, or service interruptions. LifeDrop does not guarantee that a donor will be available or that a requested donation will be completed.",
  },
  {
    title: "Privacy and Personal Information",
    content:
      "Your use of LifeDrop is also subject to our Privacy Policy, which explains how we collect, use, and protect your personal information. By using the platform, you acknowledge that your information may be processed as described in that policy.",
  },
  {
    title: "Changes to These Terms",
    content:
      "We may update these Terms as LifeDrop develops and introduces new features. Updated Terms will be published on this page. Your continued use of the platform after changes become effective constitutes acceptance of the revised Terms, to the extent permitted by applicable law.",
  },
  {
    title: "Governing Law",
    content:
      "These Terms shall be interpreted in accordance with applicable laws and regulations. Any disputes arising from the use of LifeDrop shall be handled by the competent authorities under the applicable laws of Bangladesh, where legally appropriate.",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-5xl">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            LifeDrop · Terms & Conditions
          </span>

          <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Terms of Service
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            Together, we can make a difference. Please read these terms
            carefully to understand the guidelines and responsibilities that
            help keep the LifeDrop community safe and trustworthy.
          </p>

          <div className="mx-auto mt-8 h-1 w-20 rounded-full bg-red-500" />
        </div>

        {/* Introduction */}
        <div className="mb-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="mb-3 text-xl font-semibold text-foreground">
            Welcome to LifeDrop
          </h2>

          <p className="leading-8 text-muted-foreground">
            LifeDrop connects people who are willing to donate blood with those
            who need it. These terms are designed to encourage responsible
            participation, protect our community, and maintain a trustworthy
            donation environment.
          </p>
        </div>

        {/* Terms Sections */}
        <div className="space-y-5">
          {termsSections.map((section, index) => (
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

        {/* Contact / Closing Section */}
        <div className="mt-10 overflow-hidden rounded-2xl bg-linear-to-br from-red-600 to-rose-700 p-7 text-white sm:p-10">
          <h2 className="mb-3 text-2xl font-bold">
            Let&apos;s Make Every Drop Count
          </h2>

          <p className="mb-6 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
            By being part of LifeDrop, you become part of a community built
            around compassion, responsibility, and saving lives. Thank you for
            helping us make a difference.
          </p>

          <p className="text-sm font-medium text-white/90">
            LifeDrop — Every Drop Can Save a Life.
          </p>
        </div>
      </div>
    </main>
  );
}
