"use client";

import React, { useId, useState } from "react";
import {
  PASSWORD_MIN_LENGTH,
  STRONG_PASSWORD_REQUIREMENTS,
  validateStrongPassword,
} from "@/lib/auth/passwordPolicy";

interface PasswordResponsePayload {
  message?: string;
  error?: string;
}

/**
 * Self-service password update form backed by POST /api/users/change-password.
 */
export function AccountPasswordForm() {
  const currentId = useId();
  const newId = useId();
  const confirmId = useId();
  const hintId = useId();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setStatus(null);

    if (!currentPassword) {
      setStatus({
        type: "error",
        message: "Please enter your current password.",
      });
      return;
    }

    if (!newPassword || !confirmPassword) {
      setStatus({
        type: "error",
        message: "Please enter and confirm your new password.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatus({
        type: "error",
        message: "New password and confirmation do not match.",
      });
      return;
    }

    if (newPassword === currentPassword) {
      setStatus({
        type: "error",
        message: "New password must be different from your current password.",
      });
      return;
    }

    const policyCheck = validateStrongPassword(newPassword);
    if (!policyCheck.valid) {
      setStatus({
        type: "error",
        message: policyCheck.message,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/users/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = (await response
        .json()
        .catch(() => ({}))) as PasswordResponsePayload;

      if (!response.ok) {
        setStatus({
          type: "error",
          message:
            data.error ||
            "Unable to update password. Please verify your current password and try again.",
        });
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatus({
        type: "success",
        message:
          data.message ||
          "Password updated successfully. All other active sessions have been signed out.",
      });
    } catch {
      setStatus({
        type: "error",
        message: "Network error while updating password. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputType = showPasswords ? "text" : "password";

  return (
    <section
      aria-labelledby="change-password-heading"
      className="tw-account-card"
      id="change-password"
    >
      <div className="tw-account-card__header">
        <div>
          <h2 className="tw-account-card__title" id="change-password-heading">
            Change Password
          </h2>
          <p className="tw-account-card__subtitle">
            Verify your current password to set a new credential. Other active
            sessions will be signed out automatically after a successful update.
          </p>
        </div>
      </div>

      {status ? (
        <div
          aria-live={status.type === "error" ? "assertive" : "polite"}
          className={`tw-account-alert tw-account-alert--${status.type}`}
          role={status.type === "error" ? "alert" : "status"}
        >
          {status.message}
        </div>
      ) : null}

      <form className="tw-account-form" noValidate onSubmit={handleSubmit}>
        <div className="tw-account-field">
          <label className="tw-account-field__label" htmlFor={currentId}>
            Current Password
          </label>
          <input
            autoComplete="current-password"
            className="tw-account-field__input"
            disabled={isSubmitting}
            id={currentId}
            name="currentPassword"
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
            type={inputType}
            value={currentPassword}
          />
        </div>

        <div className="tw-account-field">
          <label className="tw-account-field__label" htmlFor={newId}>
            New Password
          </label>
          <input
            aria-describedby={hintId}
            autoComplete="new-password"
            className="tw-account-field__input"
            disabled={isSubmitting}
            id={newId}
            minLength={PASSWORD_MIN_LENGTH}
            name="newPassword"
            onChange={(event) => setNewPassword(event.target.value)}
            required
            type={inputType}
            value={newPassword}
          />
          <p className="tw-account-field__hint" id={hintId}>
            {STRONG_PASSWORD_REQUIREMENTS}
          </p>
        </div>

        <div className="tw-account-field">
          <label className="tw-account-field__label" htmlFor={confirmId}>
            Confirm New Password
          </label>
          <input
            autoComplete="new-password"
            className="tw-account-field__input"
            disabled={isSubmitting}
            id={confirmId}
            minLength={PASSWORD_MIN_LENGTH}
            name="confirmPassword"
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            type={inputType}
            value={confirmPassword}
          />
        </div>

        <div className="tw-account-form__controls">
          <label className="tw-account-checkbox">
            <input
              checked={showPasswords}
              disabled={isSubmitting}
              onChange={(event) => setShowPasswords(event.target.checked)}
              type="checkbox"
            />
            <span>Show passwords</span>
          </label>

          <button
            className="tw-account-submit"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Updating Password..." : "Update Password"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AccountPasswordForm;
