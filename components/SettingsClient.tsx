"use client";

import { useState, useEffect } from "react";
import { CheckCircle, Loader2, Crown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { UserProfile } from "@/types";

interface SettingsClientProps {
  user: User;
  profile: UserProfile | null;
  upgraded: boolean;
}

export default function SettingsClient({ user, profile, upgraded }: SettingsClientProps) {
  const supabase = createClient();

  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [showUpgradedBanner, setShowUpgradedBanner] = useState(upgraded);

  // Profile edit
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [nameLoading, setNameLoading] = useState(false);
  const [nameSuccess, setNameSuccess] = useState(false);
  const [nameError, setNameError] = useState("");

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Delete account
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  useEffect(() => {
    if (upgraded) {
      const t = setTimeout(() => setShowUpgradedBanner(false), 5000);
      return () => clearTimeout(t);
    }
  }, [upgraded]);

  const isPro = profile?.subscription_status === "pro";
  const isGoogleUser = user.app_metadata?.provider === "google";

  async function handleUpdateName(e: React.FormEvent) {
    e.preventDefault();
    setNameLoading(true);
    setNameError("");
    setNameSuccess(false);

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim() })
      .eq("id", user.id);

    if (error) {
      setNameError(error.message);
    } else {
      setNameSuccess(true);
      setTimeout(() => setNameSuccess(false), 3000);
    }
    setNameLoading(false);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords don't match.");
      return;
    }

    setPasswordLoading(true);

    // Re-authenticate first, then update
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email!,
      password: currentPassword,
    });

    if (signInError) {
      setPasswordError("Current password is incorrect.");
      setPasswordLoading(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setPasswordError(error.message);
    } else {
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(false), 3000);
    }
    setPasswordLoading(false);
  }

  async function handleDeleteAccount() {
    if (deleteConfirm !== "DELETE") return;
    setDeleteLoading(true);
    try {
      await fetch("/api/account/delete", { method: "DELETE" });
      await supabase.auth.signOut();
      window.location.href = "/";
    } catch {
      setDeleteLoading(false);
    }
  }

  async function handleUpgrade() {
    setUpgradeLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      setUpgradeLoading(false);
    }
  }

  async function handleManageBilling() {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      setPortalLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Settings</h1>

      {showUpgradedBanner && (
        <div className="bg-green-50 border border-green-100 rounded-xl px-5 py-4 flex items-center gap-3 mb-6">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-green-800">You&apos;re now on Pro!</p>
            <p className="text-xs text-green-600">Unlimited interviews and full feedback unlocked.</p>
          </div>
        </div>
      )}

      {/* Profile */}
      <div className="card mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Profile</h2>
        <div className="mb-4 space-y-2">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Email</p>
            <p className="text-sm text-gray-900">{user.email}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Member since</p>
            <p className="text-sm text-gray-900">
              {new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </p>
          </div>
        </div>

        <form onSubmit={handleUpdateName} className="space-y-3">
          {nameError && (
            <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg" role="alert">{nameError}</div>
          )}
          {nameSuccess && (
            <div className="bg-green-50 text-green-700 text-sm px-3 py-2 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-4 h-4" aria-hidden="true" /> Name updated.
            </div>
          )}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1.5">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field"
              placeholder="Your full name"
            />
          </div>
          <button
            type="submit"
            disabled={nameLoading || !fullName.trim()}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            {nameLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Save name
          </button>
        </form>
      </div>

      {/* Password (hidden for Google users) */}
      {!isGoogleUser && (
        <div className="card mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Change Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-3">
            {passwordError && (
              <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg" role="alert">{passwordError}</div>
            )}
            {passwordSuccess && (
              <div className="bg-green-50 text-green-700 text-sm px-3 py-2 rounded-lg flex items-center gap-2">
                <CheckCircle className="w-4 h-4" aria-hidden="true" /> Password updated.
              </div>
            )}
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                Current password
              </label>
              <input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field"
                placeholder="Your current password"
                required
              />
            </div>
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                New password
              </label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field"
                placeholder="Min 8 characters"
                minLength={8}
                required
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field"
                placeholder="Same password again"
                minLength={8}
                required
              />
            </div>
            <button
              type="submit"
              disabled={passwordLoading}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              {passwordLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Update password
            </button>
          </form>
        </div>
      )}

      {/* Subscription */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Subscription</h2>
          {isPro && (
            <span className="flex items-center gap-1 text-xs font-medium text-[#1a56db] bg-blue-50 px-2.5 py-1 rounded-full">
              <Crown className="w-3.5 h-3.5" aria-hidden="true" />
              Pro
            </span>
          )}
        </div>

        {isPro ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              You have full access to all features — unlimited interviews, detailed feedback, filler word detection, and pace analysis.
            </p>
            <button
              onClick={handleManageBilling}
              disabled={portalLoading}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              {portalLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Manage billing
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Current plan</span>
              <span className="font-medium text-gray-900">Free</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Interviews this month</span>
              <span className="font-medium text-gray-900">
                {profile?.interviews_this_month ?? 0} / 3
              </span>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <p className="text-sm font-semibold text-gray-900 mb-2">
                  Upgrade to Pro — $19/month
                </p>
                <ul className="space-y-1.5 text-sm text-gray-600">
                  {[
                    "Unlimited interviews",
                    "Full detailed feedback on every answer",
                    "Filler word detection (um, uh, like...)",
                    "Pace and tone analysis",
                    "Full interview history",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-[#1a56db] flex-shrink-0" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={handleUpgrade}
                disabled={upgradeLoading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {upgradeLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Upgrade to Pro
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="card border-red-100">
        <h2 className="font-semibold text-red-600 mb-3">Danger Zone</h2>
        <p className="text-sm text-gray-500 mb-4">
          Permanently delete your account and all your data. This cannot be undone.
        </p>
        <div className="space-y-3">
          <div>
            <label htmlFor="deleteConfirm" className="block text-sm font-medium text-gray-700 mb-1.5">
              Type <span className="font-mono font-bold">DELETE</span> to confirm
            </label>
            <input
              id="deleteConfirm"
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              className="input-field"
              placeholder="DELETE"
            />
          </div>
          <button
            onClick={handleDeleteAccount}
            disabled={deleteConfirm !== "DELETE" || deleteLoading}
            className="bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors"
          >
            {deleteLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Delete my account
          </button>
        </div>
      </div>
    </div>
  );
}
