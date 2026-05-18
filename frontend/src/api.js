const API_BASE = "/api";

// Keeps fetch error handling
async function handle(res) {
  if (!res.ok) {
    let msg = "Request failed";
    try {
      const data = await res.json();
      msg = data.error || msg;
    } catch {
      msg = "Request failed";
    }
    throw new Error(msg);
  }
  return res.json();
}

// wrapper around the backend routes.
export const api = {
  getUsers: () =>
    fetch(`${API_BASE}/users`, {
      credentials: "include",
    }).then(handle),

  getMedia: () =>
    fetch(`${API_BASE}/media`, {
      credentials: "include",
    }).then(handle),

  createMedia: (body) =>
    fetch(`${API_BASE}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  updateMedia: (id, body) =>
    fetch(`${API_BASE}/media/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  deleteMedia: (id) =>
    fetch(`${API_BASE}/media/${id}`, {
      method: "DELETE",
      credentials: "include",
    }).then(handle),

  getEntries: () =>
    fetch(`${API_BASE}/entries`, {
      credentials: "include",
    }).then(handle),

  createEntry: (body) =>
    fetch(`${API_BASE}/entries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  updateEntry: (id, body) =>
    fetch(`${API_BASE}/entries/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  deleteEntry: (id) =>
    fetch(`${API_BASE}/entries/${id}`, {
      method: "DELETE",
      credentials: "include",
    }).then(handle),

  getCollections: () =>
    fetch(`${API_BASE}/collections`, {
      credentials: "include",
    }).then(handle),

  createCollection: (body) =>
    fetch(`${API_BASE}/collections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  deleteCollection: (id) =>
    fetch(`${API_BASE}/collections/${id}`, {
      method: "DELETE",
      credentials: "include",
    }).then(handle),

  updateCollection: (id, body) =>
    fetch(`${API_BASE}/collections/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  getCollectionItems: (id) =>
    fetch(`${API_BASE}/collections/${id}/items`, {
      credentials: "include",
    }).then(handle),

  addCollectionItem: (id, body) =>
    fetch(`${API_BASE}/collections/${id}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  removeCollectionItem: (id, entryId) =>
    fetch(`${API_BASE}/collections/${id}/items/${entryId}`, {
      method: "DELETE",
      credentials: "include",
    }).then(handle),

  getReviews: () =>
    fetch(`${API_BASE}/reviews`, {
      credentials: "include",
    }).then(handle),

  createReview: (body) =>
    fetch(`${API_BASE}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  updateReview: (id, body) =>
    fetch(`${API_BASE}/reviews/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  deleteReview: (id) =>
    fetch(`${API_BASE}/reviews/${id}`, {
      method: "DELETE",
      credentials: "include",
    }).then(handle),

  getAverageRatingsReport: () =>
    fetch(`${API_BASE}/reports/average-ratings`, {
      credentials: "include",
    }).then(handle),

  getReportMediaList: () =>
    fetch(`${API_BASE}/reports/media-list`, {
      credentials: "include",
    }).then(handle),

  getMediaReviewsReport: (mediaId) =>
    fetch(`${API_BASE}/reports/media-reviews/${mediaId}`, {
      credentials: "include",
    }).then(handle),

  me: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, {
      credentials: "include",
    });
    if (res.status === 401) return null;
    return handle(res);
  },

  login: (body) =>
    fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  signup: (body) =>
    fetch(`${API_BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  logout: () =>
    fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      credentials: "include",
    }).then(handle),

  changePassword: (body) =>
    fetch(`${API_BASE}/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  getAdminUsers: () =>
    fetch(`${API_BASE}/admin/users`, {
      credentials: "include",
    }).then(handle),

  adminCreateUser: (body) =>
    fetch(`${API_BASE}/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  adminUpdateUserRole: (userId, body) =>
    fetch(`${API_BASE}/admin/users/${userId}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  adminDeleteUser: (userId) =>
    fetch(`${API_BASE}/admin/users/${userId}`, {
      method: "DELETE",
      credentials: "include",
    }).then(handle),

  getLibraries: () =>
    fetch(`${API_BASE}/libraries`, {
      credentials: "include",
    }).then(handle),

  createLibrary: (body) =>
    fetch(`${API_BASE}/libraries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    }).then(handle),

  deleteLibrary: (id) =>
    fetch(`${API_BASE}/libraries/${id}`, {
      method: "DELETE",
      credentials: "include",
    }).then(handle),

};
