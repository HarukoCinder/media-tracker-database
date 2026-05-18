import { useState } from "react";
import { api } from "../api";

const emptyForm = {
  entry_ID: "",
  Title: "",
  Rating: "5",
  Comment: "",
};

export default function ReviewsTab({
  user,
  entries,
  reviews,
  showMsg,
  refresh,
}) {
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const isAdmin = user?.role === "admin";
  const reviewedEntryIds = new Set(reviews.map((review) => review.entry_ID));
  const reviewableEntries = editId
    ? entries
    : entries.filter((entry) => !reviewedEntryIds.has(entry.entry_ID));

  // Handles typing in the review form.
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // Puts an existing review into the form for editing.
  function startEdit(review) {
    setEditId(review.Review_ID);
    setForm({
      entry_ID: review.entry_ID || "",
      Title: review.Title || "",
      Rating: String(review.Rating ?? "5"),
      Comment: review.Comment || "",
    });
  }

  // Resets the form back to adding a new review.
  function clearForm() {
    setEditId(null);
    setForm(emptyForm);
  }

  // Saves a new review or updates the one being edited.
  async function handleSubmit(e) {
    e.preventDefault();

    if (!editId && !form.entry_ID) {
      showMsg("Select a media entry", true);
      return;
    }

    try {
      if (editId) {
        await api.updateReview(editId, {
          Title: form.Title,
          Rating: form.Rating,
          Comment: form.Comment,
        });
        showMsg("Review updated!");
      } else {
        await api.createReview({
          entry_ID: form.entry_ID,
          Title: form.Title,
          Rating: form.Rating,
          Comment: form.Comment,
        });
        showMsg("Review added!");
      }

      clearForm();
      refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Deletes a review after confirmation.
  async function handleDelete(id) {
    if (!window.confirm("Delete this review?")) return;

    try {
      await api.deleteReview(id);
      showMsg("Review deleted!");
      refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Small display helper for rating values.
  function stars(rating) {
    const n = Number(rating) || 0;
    return `${"★".repeat(n)}${"☆".repeat(5 - n)}`;
  }

  return (
    <div>
      <div className="form-section">
        <h3>{editId ? "Edit Review" : "Add Review"}</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <select
              name="entry_ID"
              value={form.entry_ID}
              onChange={handleChange}
              disabled={!!editId}
            >
              <option value="">Select Entry *</option>
              {reviewableEntries.map((e) => (
                <option key={e.entry_ID} value={e.entry_ID}>
                  {e.username} — {e.media_title}
                </option>
              ))}
            </select>

            <input
              name="Title"
              value={form.Title}
              onChange={handleChange}
              placeholder="Review Title"
            />

            <select
              name="Rating"
              value={form.Rating}
              onChange={handleChange}
            >
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>

          <textarea
            name="Comment"
            value={form.Comment}
            onChange={handleChange}
            placeholder="Write your review..."
            rows="3"
          />

          <div className="form-actions">
            <button className="btn btn-primary" type="submit">
              Save
            </button>
            {editId && (
              <button
                className="btn btn-cancel"
                type="button"
                onClick={clearForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>User</th>
            <th>Media</th>
            <th>Title</th>
            <th>Rating</th>
            <th>Likes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => (
            <tr key={review.Review_ID}>
              <td>{review.Review_ID}</td>
              <td>{review.username}</td>
              <td>{review.media_title}</td>
              <td>{review.Title || "—"}</td>
              <td>{stars(review.Rating)}</td>
              <td>{review.Likes}</td>
              <td>
                {review.user_ID === user?.user_ID && (
                  <button
                    className="btn-edit"
                    onClick={() => startEdit(review)}
                  >
                    Edit
                  </button>
                )}
                {(review.user_ID === user?.user_ID || isAdmin) && (
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(review.Review_ID)}
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
