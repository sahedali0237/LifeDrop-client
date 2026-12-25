/* Privacy page - LifeDrop */

"use client";

import { useState } from "react";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-[#0f0a14] mb-6">
          Privacy Policy
        </h1>

        <div className="bg-white dark:bg-[#151116] rounded-lg p-6 mb-8">
          <p className="text-[#140a0c] dark:text-slate-100 mb-4">
            <strong>Last updated:</strong> December 2026
          </p>

          {/* Placeholder content - replace with actual privacy policy */}
          <div className="prose dark:prose-invert">
            <h2>1. Information We Collect</h2>
            <p>
              LifeDrop may collect personally identifiable information that you
              voluntarily provide when using the Service, such as your name, email
              address, and phone number when you create an account or contact us.
            </p>

            <h2>2. How We Use Your Information</h2>
            <p>
              We use the information we collect to operate the Service, manage your
              account, process blood donation requests, send administrative
              communications, and improve our platform.
            </p>

            <h2>3. Data Security</h2>
            <p>
              We implement appropriate data security measures to protect your
              personal information. However, no method of transmission over the
              internet or electronic storage is 100% secure, and we cannot guarantee
              absolute security.
            </p>

            <h2>4. Third-Party Services</h2>
            <p>
              The Service may contain links to third-party websites or services
              that are not owned or controlled by LifeDrop. LifeDrop has no control
              over, and assumes no liability for, the content, privacy policies, or
              practices of any third-party sites or services.
            </p>

            <h2>5. Children's Privacy</h2>
            <p>
              The Service is not directed to children under the age of 13. We do not
              knowingly collect personal identifiable information from children under
              13. If you are a parent or guardian and you are concerned about your
              child's privacy, you may contact us at your discretion.
            </p>

            <h2>6. Your Rights</h2>
            <p>
              You have the right to access, correct, or delete your personal
              information. You may exercise these rights by contacting us through
              the provided channels.
            </p>

            <h2>7. Changes to This Privacy Policy</h2>
            <p>
              We may update our Privacy Policy from time to time. We will notify
              users of any changes by posting the new Privacy Policy on this page
              and updating the "Last updated" date.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}