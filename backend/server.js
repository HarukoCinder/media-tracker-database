/*
Create an .env file in the same folder as server.js:

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=media_tracker
PORT=3000
SESSION_SECRET=some_secret_here
*/

require("dotenv").config();

const express = require("express");
const mysql = require("mysql2");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcrypt");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
    },
  })
);

app.use(express.static(path.join(__dirname, "public")));


const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const dbPromise = db.promise();

db.connect((err) => {
  if (err) {
    console.error("DB connection failed:", err.message);
  } else {
    console.log("Connected to media_tracker");
  }
});

// helpers
function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: "Not logged in" });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: "Not logged in" });
  }

  if (req.session.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }

  next();
}

function parsePositiveId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function getDefaultLibraryId(user) {
  const [rows] = await dbPromise.query(
    "SELECT library_ID FROM Library WHERE user_ID = ? ORDER BY library_ID LIMIT 1",
    [user.user_ID]
  );

  if (rows.length > 0) {
    return rows[0].library_ID;
  }

  const [result] = await dbPromise.query(
    "INSERT INTO Library (user_ID, name) VALUES (?, ?)",
    [user.user_ID, `${user.username}'s Library`]
  );

  return result.insertId;
}


// MEDIA ROUTES

// Any logged-in user can view media so Tracking can still work.
app.get("/api/media", requireLogin, (req, res) => {
  db.query("SELECT * FROM Media ORDER BY media_ID DESC", (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Only admins can create media.
// user_ID is forced from the logged-in admin's session.
app.post("/api/media", requireAdmin, (req, res) => {
  const { title, media_type, release_date, content_amount, genre } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required." });
  }

  db.query(
    "INSERT INTO Media (title, media_type, release_date, content_amount, genre, user_ID) VALUES (?,?,?,?,?,?)",
    [
      title.trim(),
      media_type,
      release_date || null,
      content_amount || null,
      genre || null,
      req.session.user.user_ID,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Media added", id: result.insertId });
    }
  );
});

// Only admins can update media.
app.put("/api/media/:id", requireAdmin, (req, res) => {
  const { title, media_type, release_date, content_amount, genre } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required." });
  }

  db.query(
    "UPDATE Media SET title=?, media_type=?, release_date=?, content_amount=?, genre=? WHERE media_ID=?",
    [
      title.trim(),
      media_type,
      release_date || null,
      content_amount || null,
      genre || null,
      req.params.id,
    ],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Media updated" });
    }
  );
});

// Only admins can delete media.
app.delete("/api/media/:id", requireAdmin, (req, res) => {
  db.query("DELETE FROM Media WHERE media_ID=?", [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Media deleted" });
  });
});

// --------------------------------------------------
// ENTRY ROUTES
// --------------------------------------------------
app.get("/api/entries", requireLogin, (req, res) => {
  db.query(
    `SELECT e.*, u.username, m.title AS media_title,
            (
              SELECT GROUP_CONCAT(c.collection_ID ORDER BY c.name SEPARATOR ',')
              FROM CollectionItem ci
              JOIN Collection c ON ci.collection_ID = c.collection_ID
              WHERE ci.entry_ID = e.entry_ID AND c.user_ID = e.user_ID
            ) AS collection_ids,
            (
              SELECT GROUP_CONCAT(c.name ORDER BY c.name SEPARATOR ', ')
              FROM CollectionItem ci
              JOIN Collection c ON ci.collection_ID = c.collection_ID
              WHERE ci.entry_ID = e.entry_ID AND c.user_ID = e.user_ID
            ) AS collection_names
     FROM UserMediaEntry e
     JOIN User u ON e.user_ID = u.user_ID
     JOIN Media m ON e.media_ID = m.media_ID
     WHERE e.user_ID = ?
     ORDER BY e.entry_ID DESC`,
    [req.session.user.user_ID],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(results);
    }
  );
});

app.post("/api/entries", requireLogin, (req, res) => {
  const { media_ID, status, progress_pct, started_at, completed_at } = req.body;

  db.query(
    "INSERT INTO UserMediaEntry (user_ID, media_ID, status, progress_pct, started_at, completed_at) VALUES (?,?,?,?,?,?)",
    [
      req.session.user.user_ID,
      media_ID,
      status,
      progress_pct || 0,
      started_at || null,
      completed_at || null,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Entry added", id: result.insertId });
    }
  );
});

app.put("/api/entries/:id", requireLogin, (req, res) => {
  const { status, progress_pct, started_at, completed_at } = req.body;

  db.query(
    `UPDATE UserMediaEntry
     SET status=?, progress_pct=?, started_at=?, completed_at=?
     WHERE entry_ID=? AND user_ID=?`,
    [
      status,
      progress_pct || 0,
      started_at || null,
      completed_at || null,
      req.params.id,
      req.session.user.user_ID,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Entry not found or not yours." });
      }

      res.json({ message: "Entry updated" });
    }
  );
});

app.delete("/api/entries/:id", requireLogin, async (req, res) => {
  const entryId = parsePositiveId(req.params.id);

  if (!entryId) {
    return res.status(400).json({ error: "Invalid entry id." });
  }

  try {
    await dbPromise.beginTransaction();

    await dbPromise.query(
      `DELETE ci
       FROM CollectionItem ci
       JOIN UserMediaEntry e ON ci.entry_ID = e.entry_ID
       WHERE e.entry_ID = ? AND e.user_ID = ?`,
      [entryId, req.session.user.user_ID]
    );

    await dbPromise.query(
      `DELETE r
       FROM Review r
       JOIN UserMediaEntry e ON r.entry_ID = e.entry_ID
       WHERE e.entry_ID = ? AND e.user_ID = ?`,
      [entryId, req.session.user.user_ID]
    );

    const [result] = await dbPromise.query(
      "DELETE FROM UserMediaEntry WHERE entry_ID=? AND user_ID=?",
      [entryId, req.session.user.user_ID]
    );

    if (result.affectedRows === 0) {
      await dbPromise.rollback();
      return res.status(404).json({ error: "Entry not found or not yours." });
    }

    await dbPromise.commit();
    res.json({ message: "Entry deleted" });
  } catch (err) {
    try {
      await dbPromise.rollback();
    } catch {}

    res.status(500).json({ error: err.message });
  }
});

// collection routes
// Gets all collections for the logged-in user.
app.get("/api/collections", requireLogin, async (req, res) => {
  try {
    const [rows] = await dbPromise.query(
      `SELECT c.collection_ID, c.user_ID, c.library_ID, c.name, c.description,
              COUNT(ci.item_ID) AS item_count
       FROM Collection c
       LEFT JOIN CollectionItem ci ON c.collection_ID = ci.collection_ID
       WHERE c.user_ID = ?
       GROUP BY c.collection_ID, c.user_ID, c.library_ID, c.name, c.description
       ORDER BY c.name`,
      [req.session.user.user_ID]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Creates a new collection for the logged-in user.
app.post("/api/collections", requireLogin, async (req, res) => {
  const { name, description } = req.body;
  const trimmedName = name?.trim();

  if (!trimmedName) {
    return res.status(400).json({ error: "Collection name is required." });
  }

  try {
    const libraryId = await getDefaultLibraryId(req.session.user);
    const [result] = await dbPromise.query(
      `INSERT INTO Collection (user_ID, library_ID, name, description)
       VALUES (?, ?, ?, ?)`,
      [
        req.session.user.user_ID,
        libraryId,
        trimmedName,
        description?.trim() || null,
      ]
    );

    res.status(201).json({ message: "Collection created.", id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Deletes a collection and removes its collection item links.
app.delete("/api/collections/:id", requireLogin, async (req, res) => {
  const collectionId = parsePositiveId(req.params.id);

  if (!collectionId) {
    return res.status(400).json({ error: "Invalid collection id." });
  }

  try {
    await dbPromise.beginTransaction();

    await dbPromise.query(
      `DELETE ci
       FROM CollectionItem ci
       JOIN Collection c ON ci.collection_ID = c.collection_ID
       WHERE c.collection_ID = ? AND c.user_ID = ?`,
      [collectionId, req.session.user.user_ID]
    );

    const [result] = await dbPromise.query(
      "DELETE FROM Collection WHERE collection_ID = ? AND user_ID = ?",
      [collectionId, req.session.user.user_ID]
    );

    if (result.affectedRows === 0) {
      await dbPromise.rollback();
      return res.status(404).json({ error: "Collection not found or not yours." });
    }

    await dbPromise.commit();
    res.json({ message: "Collection deleted." });
  } catch (err) {
    try {
      await dbPromise.rollback();
    } catch {}

    res.status(500).json({ error: err.message });
  }
});

// Gets all tracked media entries inside one collection.
app.get("/api/collections/:id/items", requireLogin, async (req, res) => {
  const collectionId = parsePositiveId(req.params.id);

  if (!collectionId) {
    return res.status(400).json({ error: "Invalid collection id." });
  }

  try {
    const [collectionRows] = await dbPromise.query(
      "SELECT collection_ID FROM Collection WHERE collection_ID = ? AND user_ID = ?",
      [collectionId, req.session.user.user_ID]
    );

    if (collectionRows.length === 0) {
      return res.status(404).json({ error: "Collection not found or not yours." });
    }

    const [rows] = await dbPromise.query(
      `SELECT ci.item_ID, ci.collection_ID, ci.position,
              e.*, u.username, m.title AS media_title, m.media_type, m.genre,
              m.release_date, m.content_amount
       FROM CollectionItem ci
       JOIN UserMediaEntry e ON ci.entry_ID = e.entry_ID
       JOIN Media m ON e.media_ID = m.media_ID
       JOIN User u ON e.user_ID = u.user_ID
       JOIN Collection c ON ci.collection_ID = c.collection_ID
       WHERE c.collection_ID = ? AND c.user_ID = ? AND e.user_ID = ?
       ORDER BY ci.position, ci.item_ID`,
      [collectionId, req.session.user.user_ID, req.session.user.user_ID]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Adds one tracked media entry to a collection.
app.post("/api/collections/:id/items", requireLogin, async (req, res) => {
  const collectionId = parsePositiveId(req.params.id);
  const entryId = parsePositiveId(req.body.entry_ID);

  if (!collectionId) {
    return res.status(400).json({ error: "Invalid collection id." });
  }

  if (!entryId) {
    return res.status(400).json({ error: "Entry is required." });
  }

  try {
    const [collectionRows] = await dbPromise.query(
      "SELECT collection_ID FROM Collection WHERE collection_ID = ? AND user_ID = ?",
      [collectionId, req.session.user.user_ID]
    );

    if (collectionRows.length === 0) {
      return res.status(404).json({ error: "Collection not found or not yours." });
    }

    const [entryRows] = await dbPromise.query(
      "SELECT entry_ID FROM UserMediaEntry WHERE entry_ID = ? AND user_ID = ?",
      [entryId, req.session.user.user_ID]
    );

    if (entryRows.length === 0) {
      return res.status(403).json({ error: "You can only add your own tracked media." });
    }

    const [existingRows] = await dbPromise.query(
      "SELECT item_ID FROM CollectionItem WHERE collection_ID = ? AND entry_ID = ?",
      [collectionId, entryId]
    );

    if (existingRows.length > 0) {
      return res.json({ message: "Entry is already in this collection." });
    }

    const [positionRows] = await dbPromise.query(
      "SELECT COALESCE(MAX(position), 0) + 1 AS next_position FROM CollectionItem WHERE collection_ID = ?",
      [collectionId]
    );

    const [result] = await dbPromise.query(
      "INSERT INTO CollectionItem (collection_ID, entry_ID, position) VALUES (?, ?, ?)",
      [collectionId, entryId, positionRows[0].next_position]
    );

    res.status(201).json({ message: "Entry added to collection.", id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Removes one tracked media entry from a collection.
app.delete("/api/collections/:id/items/:entryId", requireLogin, async (req, res) => {
  const collectionId = parsePositiveId(req.params.id);
  const entryId = parsePositiveId(req.params.entryId);

  if (!collectionId) {
    return res.status(400).json({ error: "Invalid collection id." });
  }

  if (!entryId) {
    return res.status(400).json({ error: "Invalid entry id." });
  }

  try {
    const [result] = await dbPromise.query(
      `DELETE ci
       FROM CollectionItem ci
       JOIN Collection c ON ci.collection_ID = c.collection_ID
       JOIN UserMediaEntry e ON ci.entry_ID = e.entry_ID
       WHERE c.collection_ID = ? AND c.user_ID = ? AND e.entry_ID = ? AND e.user_ID = ?`,
      [collectionId, req.session.user.user_ID, entryId, req.session.user.user_ID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Collection item not found." });
    }

    res.json({ message: "Entry removed from collection." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// review routes
app.get("/api/reviews", requireLogin, (req, res) => {
  const isAdmin = req.session.user.role === "admin";

  db.query(
    `SELECT r.*, e.user_ID, m.title AS media_title, u.username
     FROM Review r
     JOIN UserMediaEntry e ON r.entry_ID = e.entry_ID
     JOIN Media m ON e.media_ID = m.media_ID
     JOIN User u ON e.user_ID = u.user_ID
     ${isAdmin ? "" : "WHERE e.user_ID = ?"}
     ORDER BY r.Review_ID DESC`,
    isAdmin ? [] : [req.session.user.user_ID],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(results);
    }
  );
});

// User can only create a review for their own entry.
app.post("/api/reviews", requireLogin, async (req, res) => {
  const { entry_ID, Comment, Title, Rating } = req.body;

  try {
    const [entryRows] = await dbPromise.query(
      "SELECT entry_ID FROM UserMediaEntry WHERE entry_ID = ? AND user_ID = ?",
      [entry_ID, req.session.user.user_ID]
    );

    if (entryRows.length === 0) {
      return res.status(403).json({ error: "You can only review your own tracked media." });
    }

    const [reviewRows] = await dbPromise.query(
      "SELECT Review_ID FROM Review WHERE entry_ID = ?",
      [entry_ID]
    );

    if (reviewRows.length > 0) {
      return res.status(409).json({ error: "You already reviewed this media." });
    }

    const [result] = await dbPromise.query(
      "INSERT INTO Review (entry_ID, Comment, Title, Rating) VALUES (?,?,?,?)",
      [entry_ID, Comment || null, Title || null, Rating]
    );

    res.json({ message: "Review added", id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User can only update reviews tied to their own entries.
app.put("/api/reviews/:id", requireLogin, async (req, res) => {
  const { Comment, Title, Rating } = req.body;

  try {
    const [result] = await dbPromise.query(
      `UPDATE Review r
       JOIN UserMediaEntry e ON r.entry_ID = e.entry_ID
       SET r.Comment=?, r.Title=?, r.Rating=?, r.edited_at=NOW()
       WHERE r.Review_ID=? AND e.user_ID=?`,
      [Comment || null, Title || null, Rating, req.params.id, req.session.user.user_ID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Review not found or not yours." });
    }

    res.json({ message: "Review updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Users can delete their own reviews. Admins can delete any review.
app.delete("/api/reviews/:id", requireLogin, async (req, res) => {
  try {
    const [result] = await dbPromise.query(
      `DELETE r
       FROM Review r
       JOIN UserMediaEntry e ON r.entry_ID = e.entry_ID
       WHERE r.Review_ID=? AND (? = 'admin' OR e.user_ID=?)`,
      [req.params.id, req.session.user.role, req.session.user.user_ID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Review not found or not allowed." });
    }

    res.json({ message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// AUTH ROUTES
// --------------------------------------------------

// Signup = create a normal user account
app.post("/api/auth/signup", async (req, res) => {
  const { username, email, age, password } = req.body;

  if (!username || !email || !age || !password) {
    return res.status(400).json({ error: "All fields are required." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO User (username, password, email, age, role) VALUES (?, ?, ?, ?, ?)",
      [username, hashedPassword, email, age, "user"],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "Username or email already exists." });
          }
          return res.status(500).json({ error: err.message });
        }

        const user = {
          user_ID: result.insertId,
          username,
          role: "user",
        };

        req.session.user = user;

        res.json({
          message: "Signup successful",
          user,
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: "Failed to hash password." });
  }
});

// Login = verify existing user
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  db.query(
    "SELECT user_ID, username, password, role FROM User WHERE username = ?",
    [username],
    async (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (results.length === 0) {
        return res.status(401).json({ error: "Invalid username or password." });
      }

      const userRow = results[0];

      try {
        const isMatch = await bcrypt.compare(password, userRow.password);

        if (!isMatch) {
          return res.status(401).json({ error: "Invalid username or password." });
        }

        const user = {
          user_ID: userRow.user_ID,
          username: userRow.username,
          role: userRow.role,
        };

        req.session.user = user;

        res.json({
          message: "Login successful",
          user,
        });
      } catch {
        res.status(500).json({ error: "Failed to verify password." });
      }
    }
  );
});

// Who is currently logged in
app.get("/api/auth/me", (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Not logged in" });
  }

  res.json({ user: req.session.user });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed" });
    }
    res.json({ message: "Logged out" });
  });
});

// Change password for the currently logged-in user.
app.post("/api/auth/change-password", requireLogin, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      error: "Current password and new password are required.",
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      error: "New password must be different from current password.",
    });
  }

  try {
    // Make sure the user knows their current password before changing it.
    const [rows] = await dbPromise.query(
      "SELECT password FROM User WHERE user_ID = ?",
      [req.session.user.user_ID]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);

    if (!isMatch) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    // Only save the hashed password, never the plain text version.
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await dbPromise.query(
      "UPDATE User SET password = ? WHERE user_ID = ?",
      [hashedPassword, req.session.user.user_ID]
    );

    res.json({ message: "Password changed." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// ADMIN USER ROUTES
// --------------------------------------------------

// Full admin view of users
app.get("/api/admin/users", requireAdmin, async (req, res) => {
  try {
    const [rows] = await dbPromise.query(
      `SELECT user_ID, username, email, age, role, created_at
       FROM User
       ORDER BY username`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin creates a user
app.post("/api/admin/users", requireAdmin, async (req, res) => {
  const { username, email, age, password, role } = req.body;

  if (!username || !email || !age || !password) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const parsedAge = Number(age);
  if (!Number.isInteger(parsedAge) || parsedAge <= 0) {
    return res.status(400).json({ error: "Age must be a valid positive whole number." });
  }

  const safeRole = role === "admin" ? "admin" : "user";

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await dbPromise.query(
      `INSERT INTO User (username, password, email, age, role)
       VALUES (?, ?, ?, ?, ?)`,
      [username, hashedPassword, email, parsedAge, safeRole]
    );

    res.status(201).json({
      message: "User created.",
      user: {
        user_ID: result.insertId,
        username,
        email,
        age: parsedAge,
        role: safeRole,
      },
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Username or email already exists." });
    }
    res.status(500).json({ error: err.message });
  }
});

// Admin updates a user's role
app.put("/api/admin/users/:id/role", requireAdmin, async (req, res) => {
  const targetId = Number(req.params.id);
  const { role } = req.body;

  if (!Number.isInteger(targetId)) {
    return res.status(400).json({ error: "Invalid user id." });
  }

  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ error: "Invalid role." });
  }

  try {
    const [rows] = await dbPromise.query(
      "SELECT user_ID, role FROM User WHERE user_ID = ?",
      [targetId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    const targetUser = rows[0];

    if (targetUser.role === "admin" && targetUser.user_ID !== req.session.user.user_ID) {
      return res.status(403).json({
        error: "You cannot edit the role of another admin.",
      });
    }

    await dbPromise.query("UPDATE User SET role = ? WHERE user_ID = ?", [
      role,
      targetId,
    ]);

    if (targetId === req.session.user.user_ID) {
      req.session.user.role = role;
    }

    res.json({ message: "Role updated." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin deletes a user and related data
app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
  const targetId = Number(req.params.id);
  const actingAdminId = req.session.user.user_ID;

  if (!Number.isInteger(targetId)) {
    return res.status(400).json({ error: "Invalid user id." });
  }

  if (targetId === actingAdminId) {
    return res.status(400).json({
      error: "You cannot delete your own account from this panel.",
    });
  }

  try {
    const [rows] = await dbPromise.query(
      "SELECT user_ID, role FROM User WHERE user_ID = ?",
      [targetId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    const targetUser = rows[0];

    if (targetUser.role === "admin") {
      return res.status(403).json({
        error: "You cannot delete another admin.",
      });
    }

    await dbPromise.beginTransaction();

    // Keep shared media valid by reassigning ownership to the acting admin.
    await dbPromise.query(
      "UPDATE Media SET user_ID = ? WHERE user_ID = ?",
      [actingAdminId, targetId]
    );

    // Remove collection items tied to the user's entries.
    await dbPromise.query(
      `DELETE ci
       FROM CollectionItem ci
       JOIN UserMediaEntry e ON ci.entry_ID = e.entry_ID
       WHERE e.user_ID = ?`,
      [targetId]
    );

    // Remove reviews tied to the user's entries.
    await dbPromise.query(
      `DELETE r
       FROM Review r
       JOIN UserMediaEntry e ON r.entry_ID = e.entry_ID
       WHERE e.user_ID = ?`,
      [targetId]
    );

    // Remove items inside the user's own collections.
    await dbPromise.query(
      `DELETE ci
       FROM CollectionItem ci
       JOIN Collection c ON ci.collection_ID = c.collection_ID
       WHERE c.user_ID = ?`,
      [targetId]
    );

    // Remove the user's collections and libraries.
    await dbPromise.query("DELETE FROM Collection WHERE user_ID = ?", [targetId]);
    await dbPromise.query("DELETE FROM Library WHERE user_ID = ?", [targetId]);

    // Remove the user's entries.
    await dbPromise.query("DELETE FROM UserMediaEntry WHERE user_ID = ?", [targetId]);

    // Finally remove the user.
    await dbPromise.query("DELETE FROM User WHERE user_ID = ?", [targetId]);

    await dbPromise.commit();

    res.json({ message: "User and related data deleted." });
  } catch (err) {
    try {
      await dbPromise.rollback();
    } catch {}

    res.status(500).json({ error: err.message });
  }
});

// REPORT ROUTES

// Report 1: Average rating for all media that has at least one review
app.get("/api/reports/average-ratings", requireLogin, async (req, res) => {
  try {
    const [rows] = await dbPromise.query(
      `SELECT 
        m.media_ID,
        m.title,
        m.media_type,
        m.genre,
        COUNT(r.Review_ID) AS total_reviews,
        AVG(r.Rating)      AS avg_rating
       FROM Media m
       JOIN UserMediaEntry ume ON m.media_ID = ume.media_ID
       JOIN Review r           ON ume.entry_ID = r.entry_ID
       GROUP BY m.media_ID, m.title, m.media_type, m.genre
       ORDER BY avg_rating DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Report 2: All reviews for a specific media item, with aggregate stats
app.get("/api/reports/media-reviews/:mediaId", requireLogin, async (req, res) => {
  const mediaId = Number(req.params.mediaId);

  if (!Number.isInteger(mediaId)) {
    return res.status(400).json({ error: "Invalid media ID." });
  }

  try {
    const [rows] = await dbPromise.query(
      `SELECT
        m.media_ID,
        m.title,
        m.media_type,
        m.genre,
        COUNT(r.Review_ID) OVER (PARTITION BY m.media_ID) AS total_reviews,
        AVG(r.Rating)      OVER (PARTITION BY m.media_ID) AS avg_rating,
        r.Review_ID,
        r.Title    AS review_title,
        r.Comment,
        r.Rating,
        r.Likes,
        r.created_at,
        r.edited_at,
        u.username AS reviewer
       FROM Media m
       JOIN UserMediaEntry ume ON m.media_ID = ume.media_ID
       JOIN Review r           ON ume.entry_ID = r.entry_ID
       JOIN User u             ON ume.user_ID  = u.user_ID
       WHERE m.media_ID = ?
       ORDER BY r.created_at DESC`,
      [mediaId]
    );

    if (rows.length === 0) {
      return res.json({ stats: null, reviews: [] });
    }

    const stats = {
      media_ID:       rows[0].media_ID,
      title:          rows[0].title,
      media_type:     rows[0].media_type,
      genre:          rows[0].genre,
      total_reviews:  rows[0].total_reviews,
      avg_rating:     parseFloat(rows[0].avg_rating).toFixed(2),
    };

    const reviews = rows.map((r) => ({
      Review_ID:    r.Review_ID,
      review_title: r.review_title,
      comment:      r.Comment,
      rating:       r.Rating,
      likes:        r.Likes,
      created_at:   r.created_at,
      edited_at:    r.edited_at,
      reviewer:     r.reviewer,
    }));

    res.json({ stats, reviews });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Media list for the Report 2 dropdown
app.get("/api/reports/media-list", requireLogin, async (req, res) => {
  try {
    const [rows] = await dbPromise.query(
      `SELECT media_ID, title, media_type 
       FROM Media 
       ORDER BY title`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
