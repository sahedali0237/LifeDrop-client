/* Terms page - LifeDrop */

"use client";

import { useState } from "react";
import Link from "next/link";

export default function TermsPage() {
  const [accepted, setAccepted] = useState(false);

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-[#0f0a14] mb-6">
          Terms of Service
        </h1>

        <div className="bg-white dark:bg-[#151116] rounded-lg p-6 mb-8">
          <p className="text-[#140a0c] dark:text-slate-100 mb-4">
            <strong>Last updated:</strong> December 2026
          </p>

          {/* Placeholder content - replace with actual terms */}
          <div className="prose dark:prose-invert">
            <h2>1. Introduction</h2>
            <p>
              These terms of service ("Terms") govern your use of the LifeDrop
              platform ("Service"). LifeDrop is a blood donation coordination
              platform designed to connect donors with recipients in need.
            </p>

            <h2>2. Eligibility</h2>
            <p>
              To use the Service, you must be eligible to donate blood according
              to your local health authority guidelines. By using the Service,
              you represent that you meet all eligibility requirements.
            </p>

            <h2>3. User Conduct</h2>
            <p>
              You agree to use the Service only for lawful purposes and in
              accordance with these Terms. You agree not to use the Service:
            </p>
            <ul className="list-disc pl-5 mb-4">
              <li>in any way that violates any applicable federal, state, local or
                international law;</li>
              <li>to transmit, or procure the sending of, any advertising or
                material, including, without limitation, "junk mail," "chain
                letters," or other similar solicitation;</li>
              <li>to impersonate any person or entity, or falsely state or
                otherwise misrepresent your affiliation with a person or entity;</li>
              <li>to engage in any other conduct that restricts or inhibits anyone's
                use or enjoyment of the Service.</li>
            </ul>

            <h2>4. Health Information</h2>
            <p>
              All health-related information provided through the Service is for
              coordination purposes only and does not constitute medical advice.
              Users should consult qualified healthcare professionals for medical
              decisions.
            </p>

            <h2>5. Termination</h2>
            <p>
              LifeDrop reserves the right to terminate or suspend your account
              immediately, without prior notice or liability, for any reason
              whatsoever, including without limitation if you breach the Terms.
            </p>

            <h2>6. Disclaimer</h2>
            <p>
              The Service is provided "as is" and "as available" without warranties
              of any kind, either express or implied. LifeDrop does not warrant that
              the Service will be uninterrupted, error-free, or that defects will
              be corrected.
            </p>

            <h2>7. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, LifeDrop, its officers,
              directors, employees and affiliates shall not be liable for any
              indirect, incidental, special, consequential or punitive damages,
              including without limitation loss of profits, data, or other
              intangible losses, resulting from your use of the Service or inability
              to use the Service.
            </p>

            <h2>8. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the
              laws of the jurisdiction where LifeDrop operates, without regard to
              its conflict of law provisions.
            </p>
          </div>
        </div>

        {/* Acceptance checkbox for sign-up */}
        <div className="mt-8 pt-8 border-t border-slate-200 dark:border-white/10">
          <p className="text-sm text-[#666] dark:text-slate-400 mb-3">
            By creating an account, you agree to these <a href="#"
              className="underline underline-offset-2 text-[#e4002b] dark:text-[#ff536d]"
              onClick={() => setAccepted(true)}>Terms of Service</a>.
          </p>
          {/* Note: Sign-up form already has its own terms checkbox */}
        </div>
      </div>
    </main>
  );
}