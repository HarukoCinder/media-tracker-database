import { useState } from "react";
import { api } from "../api";

const emptyForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function PasswordChangePanel({ showMsg }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function updateForm(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function clearForm() {
    setForm(emptyForm);
  }

  async function changePassword(e) {
    e.preventDefault();

    // Check the simple stuff here so the user gets quick feedback.
    if (!form.currentPassword || !form.newPassword) {
      showMsg("Enter your current password and a new password.", true);
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      showMsg("New passwords don't match.", true);
      return;
    }

    if (form.currentPassword === form.newPassword) {
      showMsg(
        "Pick a new password that is different from your current one.",
        true
      );
      return;
    }

    setSaving(true);

    try {
      // The server checks the old password again before saving anything.
      await api.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      showMsg("Password changed.");
      clearForm();
    } catch (err) {
      showMsg(err.message, true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="form-section">
      <h3>Change Password</h3>

      <form onSubmit={changePassword}>
        <div className="form-grid">
          <input
            name="currentPassword"
            type="password"
            value={form.currentPassword}
            onChange={updateForm}
            placeholder="Current password *"
            autoComplete="current-password"
          />

          <input
            name="newPassword"
            type="password"
            value={form.newPassword}
            onChange={updateForm}
            placeholder="New password *"
            autoComplete="new-password"
          />

          <input
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={updateForm}
            placeholder="Confirm new password *"
            autoComplete="new-password"
          />
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Password"}
          </button>

          <button
            className="btn btn-cancel"
            type="button"
            onClick={clearForm}
            disabled={saving}
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}
