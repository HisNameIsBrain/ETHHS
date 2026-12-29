"use client";

import { useState } from "react";
import type { FormEvent } from "react";

export default function ReservationPage() {
  const [name, setName] = useState("");
  const [contactMethod, setContactMethod] = useState<"phone" | "email">(
    "phone",
  );

  const [contact, setContact] = useState("");
  const [device, setDevice] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Reservation details
    const reservation = {
      name: name.trim(),
      contactMethod,
      contact: contact.trim(),
      device: device.trim() || undefined,
    };

    // Connect your Convex mutation here.

    setSubmitted(true);
  }

  const inputClass = `
    w-full rounded-lg border border-black/10
    dark:border-white/10 bg-background
    px-4 py-3 text-sm outline-none
    focus:ring-2 focus:ring-primary/30
    transition
  `;

  return (
    <main className="mx-auto max-w-lg px-6 py-12">
      <div
        className="rounded-2xl border border-black/10
        dark:border-white/10 bg-background p-6 shadow-sm"
      >
        {/* Page heading */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold">Book a Reservation</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Schedule your next device repair.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Customer name */}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Full name *
            </label>

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          {/* Contact preference */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">
              Preferred contact method
            </legend>

            <div className="grid grid-cols-2 gap-3">
              {(["phone", "email"] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  aria-pressed={contactMethod === method}
                  onClick={() => {
                    setContactMethod(method);
                    setContact("");
                    setSubmitted(false);
                  }}
                  className={`rounded-lg border px-4 py-3
                    text-sm transition ${
                      contactMethod === method
                        ? "border-primary bg-primary/10"
                        : "border-black/10 dark:border-white/10"
                    }`}
                >
                  {method === "phone" ? "Phone number" : "Email"}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Phone number or email */}
          <div className="space-y-2">
            <label htmlFor="contact" className="text-sm font-medium">
              {contactMethod === "phone" ? "Phone number *" : "Email address *"}
            </label>

            <input
              id="contact"
              type={contactMethod === "phone" ? "tel" : "email"}
              autoComplete={contactMethod === "phone" ? "tel" : "email"}
              placeholder={
                contactMethod === "phone" ? "(555) 000-0000" : "you@example.com"
              }
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          {/* Optional device name */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="device" className="text-sm font-medium">
                Device name
              </label>

              <span className="text-xs text-muted-foreground">Optional</span>
            </div>

            <input
              id="device"
              type="text"
              placeholder="e.g. PlayStation 5, iPhone 15 Pro"
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Submit reservation */}
          <button
            type="submit"
            disabled={!name.trim() || !contact.trim()}
            className="w-full rounded-lg bg-primary
              px-4 py-3 text-sm font-medium
              text-primary-foreground transition
              hover:opacity-90 disabled:opacity-50"
          >
            Book Reservation
          </button>

          {/* Submission feedback */}
          {submitted && (
            <p role="status" className="text-center text-sm text-green-600">
              Form completed successfully.
            </p>
          )}

          <p className="text-center text-xs text-muted-foreground">
            We will contact you to confirm your reservation.
          </p>
        </form>
      </div>
    </main>
  );
}
