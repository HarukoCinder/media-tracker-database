import { useState } from "react";
import { api } from "../api";

const initialForm = {
  username: "",
  email: "",
  age: "",
  password: "",
  confirmPassword: "",
  role: "user",
};

export default function UsersAdminTab({
  currentUser,
  users,
  showMsg,
  refresh,
}) {
  const [newUserForm, setNewUserForm] = useState(initialForm);
  const [pendingRoles, setPendingRoles] = useState({});

  // Updates the add-user form as the admin types.
  function updateForm(e) {
    const { name, value } = e.target;

    setNewUserForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Clears the add-user form.
  function resetForm() {
    setNewUserForm(initialForm);
  }

  // Uses the pending role if the admin changed it but has not saved yet.
  function getSelectedRole(user) {
    return pendingRoles[user.user_ID] ?? user.role;
  }

  // Tracks role dropdown changes before saving them.
  function changePendingRole(userId, nextRole) {
    setPendingRoles((prev) => ({
      ...prev,
      [userId]: nextRole,
    }));
  }

  // Blocks editing self and other admin accounts from this table.
  function isLockedUser(user) {
    const isSelf = user.user_ID === currentUser.user_ID;
    const isAdmin = user.role === "admin";
    return isSelf || isAdmin;
  }

  // Creates a new user from the admin form.
  async function createUser(e) {
    e.preventDefault();

    const username = newUserForm.username.trim();
    const email = newUserForm.email.trim();
    const age = Number(newUserForm.age);

    if (!username || !email || !newUserForm.password) {
      showMsg("Username, email, and password are required.", true);
      return;
    }

    if (!Number.isInteger(age) || age <= 0) {
      showMsg("Age must be a valid positive whole number.", true);
      return;
    }

    if (newUserForm.password !== newUserForm.confirmPassword) {
      showMsg("Passwords do not match.", true);
      return;
    }

    try {
      await api.adminCreateUser({
        username,
        email,
        age,
        password: newUserForm.password,
        role: newUserForm.role,
      });

      showMsg("User created.");
      resetForm();
      refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Saves a role change for one user.
  async function saveRole(user) {
    const nextRole = getSelectedRole(user);

    if (nextRole === user.role) {
      showMsg("No role change to save.");
      return;
    }

    try {
      await api.adminUpdateUserRole(user.user_ID, { role: nextRole });
      showMsg("Role updated.");
      refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Deletes a non-admin user after confirming.
  async function deleteUser(user) {
    if (user.user_ID === currentUser.user_ID) {
      showMsg("You cannot delete your own account from this panel.", true);
      return;
    }

    if (user.role === "admin") {
      showMsg("You cannot delete another admin.", true);
      return;
    }

    const confirmed = window.confirm(
      `Delete ${user.username}? This will remove their related data.`
    );

    if (!confirmed) return;

    try {
      await api.adminDeleteUser(user.user_ID);
      showMsg("User deleted.");
      refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  return (
    <div>
      <div className="form-section">
        <h3>Add User</h3>

        <form onSubmit={createUser}>
          <div className="form-grid">
            <input
              name="username"
              value={newUserForm.username}
              onChange={updateForm}
              placeholder="Username *"
            />

            <input
              name="email"
              type="email"
              value={newUserForm.email}
              onChange={updateForm}
              placeholder="Email *"
            />

            <input
              name="age"
              type="number"
              min="1"
              value={newUserForm.age}
              onChange={updateForm}
              placeholder="Age *"
            />

            <select
              name="role"
              value={newUserForm.role}
              onChange={updateForm}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>

            <input
              name="password"
              type="password"
              value={newUserForm.password}
              onChange={updateForm}
              placeholder="Password *"
            />

            <input
              name="confirmPassword"
              type="password"
              value={newUserForm.confirmPassword}
              onChange={updateForm}
              placeholder="Confirm Password *"
            />
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit">
              Create User
            </button>

            <button
              className="btn btn-cancel"
              type="button"
              onClick={resetForm}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Email</th>
            <th>Age</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => {
            const locked = isLockedUser(user);

            return (
              <tr key={user.user_ID}>
                <td>{user.user_ID}</td>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>{user.age ?? "—"}</td>

                <td>
                  {locked ? (
                    <span>{user.role}</span>
                  ) : (
                    <select
                      value={getSelectedRole(user)}
                      onChange={(e) =>
                        changePendingRole(user.user_ID, e.target.value)
                      }
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  )}
                </td>

                <td>
                  {!locked && (
                    <>
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => saveRole(user)}
                      >
                        Save Role
                      </button>

                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => deleteUser(user)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
