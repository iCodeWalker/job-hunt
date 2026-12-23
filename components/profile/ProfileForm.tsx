"use client";

import { useState } from "react";
import { saveProfile } from "@/actions/profile";
import {
  authorizations,
  completion,
  degrees,
  levels,
  remoteOptions,
  tones,
  type ProfileDraft,
} from "@/lib/profile";
import { ConnectedAccounts } from "./ConnectedAccounts";
import { ProfileField } from "./ProfileField";
import { ProfileProgress } from "./ProfileProgress";
import { ResumeUpload } from "./ResumeUpload";
import { TagInput } from "./TagInput";
import { WorkExperience } from "./WorkExperience";

type Props = { owner: string; email: string; initial: ProfileDraft; hasResume: boolean };

export function ProfileForm({ owner, email, initial, hasResume }: Props): React.JSX.Element {
  const [details, setDetails] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string }>();
  function change(patch: Partial<ProfileDraft>): void {
    setDetails((current) => ({ ...current, ...patch }));
    setFeedback(undefined);
  }
  function bind(key: Exclude<keyof ProfileDraft, "skills" | "industries" | "roles">): {
    value: string;
    onChange: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement>;
  } {
    return {
      value: details[key],
      onChange: (event): void => change({ [key]: event.target.value }),
    };
  }
  async function submit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(undefined);
    try {
      const result = await saveProfile(owner, details);
      if (result.success) {
        setDetails(result.data);
        setFeedback({ error: false, message: "Profile saved." });
      } else setFeedback({ error: true, message: result.error });
    } catch {
      setFeedback({
        error: true,
        message: "Couldn’t confirm your save. Check your connection and try again.",
      });
    } finally {
      setSaving(false);
    }
  }
  const section = "grid grid-cols-1 gap-5 border-b border-border py-8 sm:grid-cols-2 sm:py-12";
  const heading = "mb-1 text-base font-semibold sm:col-span-2";
  return (
    <main className="ph-no-capture ph-mask mx-auto grid w-full max-w-[1000px] grid-cols-1 gap-5 px-4 py-5 text-sm sm:gap-8 sm:p-8">
      <ProfileProgress {...completion(details, email)} />
      <ConnectedAccounts />
      <ResumeUpload owner={owner} initialResume={hasResume} />
      <form
        autoComplete="off"
        onSubmit={submit}
        aria-busy={saving}
        className="min-w-0 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-8"
      >
        <fieldset disabled={saving} className="min-w-0">
          <div className="border-b border-border pb-4">
            <h1 className="text-xl font-bold">Profile Information</h1>
            <p className="mt-1 text-text-secondary">
              This context is used to accurately represent you in agent interactions.
            </p>
          </div>
          <section className={section}>
            <h2 className={heading}>Personal Info</h2>
            <ProfileField label="Full Name" muted {...bind("name")} />
            <ProfileField label="Email" muted type="email" readOnly value={email} />
            <ProfileField
              label="Phone Number"
              type="tel"
              placeholder="+1 (555) 000-0000"
              {...bind("phone")}
            />
            <ProfileField label="Location" placeholder="City, Country" {...bind("location")} />
            <ProfileField label="LinkedIn URL" muted type="url" {...bind("linkedin")} />
            <ProfileField label="Portfolio / GitHub" muted type="url" {...bind("portfolio")} />
            <div className="sm:col-span-2 sm:w-1/2">
              <ProfileField
                label="Work Authorization"
                optionalChoice
                options={authorizations}
                {...bind("authorization")}
              />
            </div>
          </section>
          <section className={section}>
            <h2 className={heading}>Professional Info</h2>
            <ProfileField label="Current/Recent Job Title" wide muted {...bind("title")} />
            <ProfileField label="Experience Level" optionalChoice options={levels} {...bind("level")} />
            <ProfileField
              label="Years of Experience"
              type="number"
              min={0}
              max={100}
              muted
              {...bind("years")}
            />
            <TagInput
              label="Skills"
              placeholder="Add a skill"
              tags={details.skills}
              onChange={(skills) => change({ skills })}
            />
            <TagInput
              label="Industries Worked In (Optional)"
              placeholder="E.g. FinTech, Healthcare"
              tags={details.industries}
              onChange={(industries) => change({ industries })}
            />
          </section>
          <WorkExperience roles={details.roles} onChange={(roles) => change({ roles })} />
          <section className={section}>
            <h2 className={heading}>Education</h2>
            <ProfileField label="Highest Degree" optionalChoice options={degrees} {...bind("degree")} />
            <ProfileField label="Field of Study" {...bind("study")} />
            <ProfileField
              label="Institution Name"
              placeholder="E.g. State University"
              {...bind("institution")}
            />
            <ProfileField
              label="Graduation Year"
              inputMode="numeric"
              maxLength={4}
              placeholder="YYYY"
              {...bind("year")}
            />
          </section>
          <section className={section}>
            <h2 className={heading}>Job Preferences</h2>
            <ProfileField label="Job Titles Seeking" muted wide {...bind("jobs")} />
            <ProfileField label="Remote Preference" options={remoteOptions} {...bind("remote")} />
            <ProfileField
              label="Salary Expectation (Optional)"
              placeholder="E.g. $120k+"
              {...bind("salary")}
            />
            <ProfileField
              label="Preferred Locations (Optional)"
              wide
              placeholder="E.g. New York, London"
              {...bind("locations")}
            />
            <ProfileField label="Cover Letter Tone" options={tones} {...bind("tone")} />
          </section>
          <button
            type="submit"
            className="mt-8 w-full cursor-pointer rounded-lg bg-accent py-3.5 font-bold text-accent-foreground shadow-sm hover:bg-accent-dark"
          >
            {saving ? "Saving…" : "Save Profile"}
          </button>
        </fieldset>
        {feedback && (
          <p
            role={feedback.error ? "alert" : "status"}
            className={`mt-3 text-center ${feedback.error ? "text-error" : "text-success-dark"}`}
          >
            {feedback.message}
          </p>
        )}
      </form>
    </main>
  );
}
