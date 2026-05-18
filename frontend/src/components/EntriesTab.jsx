import { useMemo, useState } from "react";
import { api } from "../api";

function makeEmptyForm(userId = "") {
  return {
    user_ID: userId,
    media_ID: "",
    status: "planning",
    progress_pct: "",
    started_at: "",
    completed_at: "",
  };
}

function fmtDate(d) {
  return d ? d.split("T")[0] : "-";
}

function getEntryCollectionIds(entry) {
  if (!entry.collection_ids) return [];
  return String(entry.collection_ids)
    .split(",")
    .map((id) => Number(id))
    .filter(Boolean);
}

export default function EntriesTab({
  user,
  media,
  entries,
  collections,
  showMsg,
  refresh,
}) {
  const [form, setForm] = useState(makeEmptyForm(user?.user_ID || ""));
  const [editId, setEditId] = useState(null);
  const [collectionForm, setCollectionForm] = useState({
    name: "",
    description: "",
  });
  const [activeCollectionId, setActiveCollectionId] = useState("all");
  const [collectionEntries, setCollectionEntries] = useState([]);
  const [collectionLoading, setCollectionLoading] = useState(false);

  const userEntries = useMemo(() => {
    if (!user) return [];
    return entries.filter((entry) => entry.user_ID === user.user_ID);
  }, [entries, user]);

  const activeCollection = useMemo(() => {
    if (activeCollectionId === "all") return null;
    return collections.find(
      (collection) => collection.collection_ID === Number(activeCollectionId)
    );
  }, [activeCollectionId, collections]);

  const visibleEntries =
    activeCollectionId === "all" ? userEntries : collectionEntries;

  // Updates the tracking form as the user edits fields.
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // Updates the small create-collection form.
  function handleCollectionFormChange(e) {
    const { name, value } = e.target;
    setCollectionForm((prev) => ({ ...prev, [name]: value }));
  }

  // Puts a tracked media entry into edit mode.
  function startEdit(entry) {
    setEditId(entry.entry_ID);
    setForm({
      user_ID: entry.user_ID || "",
      media_ID: entry.media_ID || "",
      status: entry.status || "planning",
      progress_pct: entry.progress_pct ?? "",
      started_at: entry.started_at ? entry.started_at.split("T")[0] : "",
      completed_at: entry.completed_at ? entry.completed_at.split("T")[0] : "",
    });
  }

  // Clears the entry form back to a new item.
  function clearForm() {
    setEditId(null);
    setForm(makeEmptyForm(user?.user_ID || ""));
  }

  // Loads the media inside a collection when it is opened.
  async function loadCollectionItems(collectionId = activeCollectionId) {
    if (collectionId === "all") {
      setCollectionEntries([]);
      return;
    }

    setCollectionLoading(true);
    try {
      const data = await api.getCollectionItems(collectionId);
      setCollectionEntries(data);
    } catch (err) {
      showMsg(err.message, true);
    } finally {
      setCollectionLoading(false);
    }
  }

  // Switches between all tracked media and a collection view.
  async function openCollection(collectionId) {
    setActiveCollectionId(collectionId);
    await loadCollectionItems(collectionId);
  }

  // Creates a new collection from the sidebar.
  async function handleCreateCollection(e) {
    e.preventDefault();

    if (!collectionForm.name.trim()) {
      showMsg("Collection name is required.", true);
      return;
    }

    try {
      const data = await api.createCollection({
        name: collectionForm.name,
        description: collectionForm.description,
      });

      setCollectionForm({ name: "", description: "" });
      showMsg("Collection created!");
      await refresh();

      if (data?.id) {
        await openCollection(data.id);
      }
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Deletes just the collection, not the tracked media inside it.
  async function handleDeleteCollection(collectionId) {
    if (
      !window.confirm(
        "Delete this collection? The tracked media will stay in Tracking."
      )
    ) {
      return;
    }

    try {
      await api.deleteCollection(collectionId);
      showMsg("Collection deleted!");

      if (String(activeCollectionId) === String(collectionId)) {
        setActiveCollectionId("all");
        setCollectionEntries([]);
      }

      await refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Saves a new tracking entry or updates an existing one.
  async function handleSubmit(e) {
    e.preventDefault();

    if (!user?.user_ID) {
      showMsg("You must be logged in.", true);
      return;
    }

    if (!editId && !form.media_ID) {
      showMsg("Media is required", true);
      return;
    }

    try {
      if (editId) {
        await api.updateEntry(editId, {
          status: form.status,
          progress_pct: form.progress_pct || 0,
          started_at: form.started_at || null,
          completed_at: form.completed_at || null,
        });
        showMsg("Entry updated!");
      } else {
        const createdEntry = await api.createEntry({
          user_ID: user.user_ID,
          media_ID: form.media_ID,
          status: form.status,
          progress_pct: form.progress_pct || 0,
          started_at: form.started_at || null,
          completed_at: form.completed_at || null,
        });

        if (activeCollectionId !== "all" && createdEntry?.id) {
          await api.addCollectionItem(activeCollectionId, {
            entry_ID: createdEntry.id,
          });
          showMsg("Entry added to collection!");
        } else {
          showMsg("Entry added!");
        }
      }

      clearForm();
      await refresh();

      if (activeCollectionId !== "all") {
        await loadCollectionItems(activeCollectionId);
      }
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Removes a tracked media entry after confirmation.
  async function handleDelete(id) {
    if (!window.confirm("Delete this entry?")) return;

    try {
      await api.deleteEntry(id);
      showMsg("Entry deleted!");
      await refresh();

      if (activeCollectionId !== "all") {
        await loadCollectionItems(activeCollectionId);
      }
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Adds an existing tracked entry into a collection.
  async function handleAddToCollection(collectionId, entryId) {
    if (!collectionId) return;

    try {
      await api.addCollectionItem(collectionId, { entry_ID: entryId });
      showMsg("Added to collection!");
      await refresh();
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Removes the entry from the open collection only.
  async function handleRemoveFromCollection(entryId) {
    if (activeCollectionId === "all") return;

    try {
      await api.removeCollectionItem(activeCollectionId, entryId);
      showMsg("Removed from collection!");
      await refresh();
      await loadCollectionItems(activeCollectionId);
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  return (
    <div className="tracking-layout">
      <aside className="form-section collections-panel">
        <h3>Collections</h3>

        <div className="collection-list">
          <button
            className={
              activeCollectionId === "all"
                ? "collection-choice active"
                : "collection-choice"
            }
            type="button"
            onClick={() => openCollection("all")}
          >
            <span>All tracked media</span>
            <strong>{userEntries.length}</strong>
          </button>

          {collections.map((collection) => (
            <div
              className={
                String(activeCollectionId) === String(collection.collection_ID)
                  ? "collection-row active"
                  : "collection-row"
              }
              key={collection.collection_ID}
            >
              <button
                className="collection-choice"
                type="button"
                onClick={() => openCollection(collection.collection_ID)}
              >
                <span>{collection.name}</span>
                <strong>{collection.item_count}</strong>
              </button>
              <button
                className="collection-delete"
                type="button"
                onClick={() => handleDeleteCollection(collection.collection_ID)}
                title="Delete collection"
              >
                x
              </button>
            </div>
          ))}
        </div>

        <form className="collection-form" onSubmit={handleCreateCollection}>
          <input
            name="name"
            value={collectionForm.name}
            onChange={handleCollectionFormChange}
            placeholder="New collection name"
          />
          <textarea
            name="description"
            value={collectionForm.description}
            onChange={handleCollectionFormChange}
            placeholder="Description"
            rows="3"
          />
          <button className="btn btn-primary" type="submit">
            Create Collection
          </button>
        </form>
      </aside>

      <main className="tracking-main">
        <div className="form-section">
          <h3>
            {editId ? "Edit Entry" : "Add Entry"}
            {activeCollection ? ` in ${activeCollection.name}` : ""}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <input value={user?.username || ""} disabled />

              <select
                name="media_ID"
                value={form.media_ID}
                onChange={handleChange}
                disabled={!!editId}
              >
                <option value="">Select Media *</option>
                {media.map((m) => (
                  <option key={m.media_ID} value={m.media_ID}>
                    {m.title}
                  </option>
                ))}
              </select>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
                <option value="on_hold">On Hold</option>
              </select>

              <input
                name="progress_pct"
                type="number"
                min="0"
                max="100"
                value={form.progress_pct}
                onChange={handleChange}
                placeholder="Progress %"
              />

              <input
                name="started_at"
                type="date"
                value={form.started_at}
                onChange={handleChange}
              />

              <input
                name="completed_at"
                type="date"
                value={form.completed_at}
                onChange={handleChange}
              />
            </div>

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

        <div className="table-heading">
          <h3>{activeCollection ? activeCollection.name : "All tracked media"}</h3>
          {collectionLoading && <span>Loading collection...</span>}
        </div>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Media</th>
              <th>Status</th>
              <th>Progress</th>
              <th>Started</th>
              <th>Completed</th>
              <th>Collection</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleEntries.map((entry) => (
              <tr key={entry.entry_ID}>
                <td>{entry.entry_ID}</td>
                <td>{entry.media_title}</td>
                <td>{entry.status}</td>
                <td>{entry.progress_pct}%</td>
                <td>{fmtDate(entry.started_at)}</td>
                <td>{fmtDate(entry.completed_at)}</td>
                <td>
                  {activeCollection ? (
                    <button
                      className="btn-delete"
                      onClick={() => handleRemoveFromCollection(entry.entry_ID)}
                    >
                      Remove
                    </button>
                  ) : (
                    <select
                      className="collection-select"
                      value={entry.collection_names ? "__current" : ""}
                      onChange={(e) =>
                        handleAddToCollection(e.target.value, entry.entry_ID)
                      }
                      disabled={collections.length === 0}
                    >
                      <option value="" disabled={!!entry.collection_names}>
                        {collections.length === 0
                          ? "No collections"
                          : entry.collection_names || "Add to..."}
                      </option>
                      {entry.collection_names && (
                        <option value="__current" disabled>
                          {entry.collection_names}
                        </option>
                      )}
                      {collections
                        .filter(
                          (collection) =>
                            !getEntryCollectionIds(entry).includes(
                              collection.collection_ID
                            )
                        )
                        .map((collection) => (
                          <option
                            key={collection.collection_ID}
                            value={collection.collection_ID}
                          >
                            {collection.name}
                          </option>
                        ))}
                    </select>
                  )}
                </td>
                <td>
                  <button
                    className="btn-edit"
                    onClick={() => startEdit(entry)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(entry.entry_ID)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {visibleEntries.length === 0 && (
              <tr>
                <td colSpan="8" className="empty-table">
                  {activeCollection
                    ? "This collection does not have tracked media yet."
                    : "No tracked media yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </main>
    </div>
  );
}
