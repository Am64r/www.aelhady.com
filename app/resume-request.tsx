"use client";

import { useEffect, useRef, useState } from "react";

interface NavLink {
  label: string;
  href: string;
  external: boolean;
}

interface HeaderLinksProps {
  links: readonly NavLink[];
}

export function HeaderLinks({ links }: HeaderLinksProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">(
    "idle",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      nameInputRef.current?.focus();
    }
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => !prev);
    if (status === "sent" || status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCompany = company.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || status === "submitting") {
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/resume-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          company: trimmedCompany,
          email: trimmedEmail,
          website,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setStatus("error");
        setErrorMessage(
          data?.error || "Could not send request right now. Try emailing directly.",
        );
        return;
      }

      setStatus("sent");
      setName("");
      setCompany("");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorMessage("Could not send request right now. Try emailing directly.");
    }
  };

  const inputClassName =
    "min-w-0 w-full rounded-md border border-[#ded9cf] bg-[#faf9f6] px-3 py-1.5 text-[13.5px] text-[#171614] placeholder:text-[#a29d93] focus:border-[#171614] focus:outline-none dark:border-[#2f2d29] dark:bg-[#111110] dark:text-[#eceae4] dark:placeholder:text-[#5d5a53] dark:focus:border-[#9c978e]";

  return (
    <div className="space-y-4 pt-2">
      <nav aria-label="Links" className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noopener noreferrer" : undefined}
            className="text-[14px] text-[#35332e] underline decoration-[#ccc7bc] decoration-[1px] underline-offset-[5px] transition-colors duration-150 hover:text-[#171614] hover:decoration-[#171614] dark:text-[#c7c3ba] dark:decoration-[#3f3d38] dark:hover:text-[#eceae4] dark:hover:decoration-[#eceae4]"
          >
            {link.label}
          </a>
        ))}
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={open}
          className="text-[14px] text-[#35332e] underline decoration-[#ccc7bc] decoration-[1px] underline-offset-[5px] transition-colors duration-150 hover:text-[#171614] hover:decoration-[#171614] dark:text-[#c7c3ba] dark:decoration-[#3f3d38] dark:hover:text-[#eceae4] dark:hover:decoration-[#eceae4]"
        >
          Request Resume
        </button>
      </nav>

      {open && (
        <div className="max-w-[420px] rounded-lg border border-[#e6e2d9] bg-[#f4f2ec]/70 p-3.5 dark:border-[#262522] dark:bg-[#181715]">
          {status === "sent" ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-[13.5px] text-[#35332e] dark:text-[#d5d1c8]">
                Got it — I&apos;ll email my resume over shortly.
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[12.5px] text-[#8a857c] transition-colors hover:text-[#171614] dark:text-[#7a766e] dark:hover:text-[#eceae4]"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <p className="text-[13px] text-[#5e5a53] dark:text-[#9c978e]">
                Leave your details and I&apos;ll send my resume over.
              </p>

              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  ref={nameInputRef}
                  id="resume-name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Name"
                  aria-label="Name"
                  className={inputClassName}
                />
                <input
                  id="resume-company"
                  type="text"
                  maxLength={100}
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Company (optional)"
                  aria-label="Company"
                  className={inputClassName}
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="resume-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="you@company.com"
                  aria-label="Email"
                  className={inputClassName}
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="shrink-0 rounded-md bg-[#171614] px-3 py-1.5 text-[13px] font-medium text-[#faf9f6] transition-opacity hover:opacity-85 disabled:opacity-50 dark:bg-[#eceae4] dark:text-[#111110]"
                >
                  {status === "submitting" ? "Sending..." : "Send"}
                </button>
              </div>

              {status === "error" && errorMessage && (
                <p role="alert" className="text-[12.5px] text-[#b44338] dark:text-[#e37b71]">
                  {errorMessage}
                </p>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
