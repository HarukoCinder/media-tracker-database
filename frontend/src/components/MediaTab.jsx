import { useState } from "react";
import { api } from "../api";

const emptyForm = {
  title: "",
  media_type: "movie",
  release_date: "",
  content_amount: "",
  genre: "",
};

function fmtDate(d) {
  return d ? d.split("T")[0] : "—";
}

export default function MediaTab({ media, showMsg, refresh }) {
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  // Keeps the media form in sync while typing.
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Loads an existing media row into the form.
  function startEdit(item) {
    setEditId(item.media_ID);
    setForm({
      title: item.title || "",
      media_type: item.media_type || "movie",
      release_date: item.release_date ? item.release_date.split("T")[0] : "",
      content_amount: item.content_amount || "",
      genre: item.genre || "",
    });
  }

  // Goes back to a blank add-media form.
  function clearForm() {
    setEditId(null);
    setForm(emptyForm);
  }

  // Creates new media or saves edits to an existing one.
  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim()) {
      showMsg("Title is required", true);
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        media_type: form.media_type,
        release_date: form.release_date || null,
        content_amount: form.content_amount === "" ? null : Number(form.content_amount),
        genre: form.genre.trim() || null,
      };

      if (editId) {
        await api.updateMedia(editId, payload);
        showMsg("Media updated!");
      } else {
        await api.createMedia(payload);
        showMsg("Media added!");
      }

      clearForm();
      refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Removes a media item after the admin confirms.
  async function handleDelete(id) {
    if (!window.confirm("Delete this media?")) return;

    try {
      await api.deleteMedia(id);
      showMsg("Media deleted!");
      refresh();

      if (editId === id) {
        clearForm();
      }
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  return (
    <div>
      <div className="form-section">
        <h3>{editId ? "Edit Media" : "Add Media"}</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Title *"
            />

            <select
              name="media_type"
              value={form.media_type}
              onChange={handleChange}
            >
              <option value="movie">Movie</option>
              <option value="tv_show">TV Show</option>
              <option value="anime">Anime</option>
              <option value="book">Book</option>
              <option value="game">Game</option>
            </select>

            <input
              name="release_date"
              type="date"
              value={form.release_date}
              onChange={handleChange}
            />

            <input
              name="content_amount"
              type="number"
              min="0"
              value={form.content_amount}
              onChange={handleChange}
              placeholder="Content Amount"
            />

            <input
              name="genre"
              value={form.genre}
              onChange={handleChange}
              placeholder="Genre"
            />
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit">
              {editId ? "Update" : "Save"}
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
            <th>Title</th>
            <th>Type</th>
            <th>Release Date</th>
            <th>Amount</th>
            <th>Genre</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {media.map((m) => (
            <tr key={m.media_ID}>
              <td>{m.media_ID}</td>
              <td>{m.title}</td>
              <td>{m.media_type}</td>
              <td>{fmtDate(m.release_date)}</td>
              <td>{m.content_amount ?? "—"}</td>
              <td>{m.genre || "—"}</td>
              <td>
                <button
                  type="button"
                  className="btn-edit"
                  onClick={() => startEdit(m)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => handleDelete(m.media_ID)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
