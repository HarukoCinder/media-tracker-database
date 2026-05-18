import { useEffect, useState } from "react";
import { api } from "./api";
import AuthPanel from "./components/AuthPanel";
import PasswordChangePanel from "./components/PasswordChangePanel";
import MediaTab from "./components/MediaTab";
import EntriesTab from "./components/EntriesTab";
import ReviewsTab from "./components/ReviewsTab";
import ReportsTab from "./components/ReportsTab";
import UsersAdminTab from "./components/UsersAdminTab";
import "./styles.css";

// Main shell for login state, shared data, and tabs.
export default function App() {
  const [activeTab, setActiveTab] = useState("entries");
  const [msg, setMsg] = useState(null);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [media, setMedia] = useState([]);
  const [entries, setEntries] = useState([]);
  const [collections, setCollections] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);

  useEffect(() => {
    checkSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check if the user already has a session.
  async function checkSession() {
    try {
      const data = await api.me();

      if (data?.user) {
        setUser(data.user);

        if (data.user.role === "admin") {
          setActiveTab("media");
        } else {
          setActiveTab("entries");
        }

        await loadAll(data.user);
      }
    } catch (err) {
      showMsg(err.message, true);
    } finally {
      setAuthLoading(false);
    }
  }

  // Pull in the data most tabs need.
  async function loadAll(currentUser = user) {
    try {
      const [mediaData, entriesData, collectionsData, reviewsData] = await Promise.all([
        api.getMedia(),
        api.getEntries(),
        api.getCollections(),
        api.getReviews(),
      ]);

      setMedia(mediaData);
      setEntries(entriesData);
      setCollections(collectionsData);
      setReviews(reviewsData);

      if (currentUser?.role === "admin") {
        const usersData = await api.getAdminUsers();
        setAdminUsers(usersData);
      } else {
        setAdminUsers([]);
      }
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  // Show a short success/error message.
  function showMsg(text, isError = false) {
    setMsg({ text, isError });
    setTimeout(() => setMsg(null), 3000);
  }

  // Set up the app after login or signup.
  async function handleAuthSuccess(nextUser) {
    setUser(nextUser);

    if (nextUser.role === "admin") {
      setActiveTab("media");
    } else {
      setActiveTab("entries");
    }

    await loadAll(nextUser);
  }

  // Clear everything out after logout.
  async function handleLogout() {
    try {
      await api.logout();
      setUser(null);
      setMedia([]);
      setEntries([]);
      setCollections([]);
      setReviews([]);
      setAdminUsers([]);
      setActiveTab("entries");
      showMsg("Logged out.");
    } catch (err) {
      showMsg(err.message, true);
    }
  }

  const isAdmin = user?.role === "admin";

  if (authLoading) {
    return (
      <div className="app">
        <div className="form-section">
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app">
        <header>
          <h1>Media Tracker</h1>
          <p>Login or create an account</p>
        </header>
        <AuthPanel onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Media Tracker</h1>
          <p>
            Signed in as <strong>{user.username}</strong>
            {user.role ? ` (${user.role})` : ""}
          </p>
        </div>

        <button className="btn btn-cancel" type="button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <nav>
        {isAdmin && (
          <>
            <button
              className={activeTab === "media" ? "active" : ""}
              onClick={() => setActiveTab("media")}
            >
              Media
            </button>

            <button
              className={activeTab === "users" ? "active" : ""}
              onClick={() => setActiveTab("users")}
            >
              Users
            </button>
          </>
        )}

        <button
          className={activeTab === "entries" ? "active" : ""}
          onClick={() => setActiveTab("entries")}
        >
          Tracking
        </button>

        <button
          className={activeTab === "reviews" ? "active" : ""}
          onClick={() => setActiveTab("reviews")}
        >
          Reviews
        </button>

        <button
          className={activeTab === "reports" ? "active" : ""}
          onClick={() => setActiveTab("reports")}
        >
          Reports
        </button>

        <button
          className={activeTab === "account" ? "active" : ""}
          onClick={() => setActiveTab("account")}
        >
          Account
        </button>
      </nav>

      {msg && (
        <div className={msg.isError ? "msg error" : "msg"}>
          {msg.text}
        </div>
      )}

      {isAdmin && activeTab === "media" && (
        <MediaTab
          media={media}
          showMsg={showMsg}
          refresh={() => loadAll(user)}
        />
      )}

      {isAdmin && activeTab === "users" && (
        <UsersAdminTab
          currentUser={user}
          users={adminUsers}
          showMsg={showMsg}
          refresh={() => loadAll(user)}
        />
      )}

      {activeTab === "entries" && (
        <EntriesTab
          user={user}
          media={media}
          entries={entries}
          collections={collections}
          showMsg={showMsg}
          refresh={() => loadAll(user)}
        />
      )}

      {activeTab === "reviews" && (
        <ReviewsTab
          user={user}
          entries={entries}
          reviews={reviews}
          showMsg={showMsg}
          refresh={() => loadAll(user)}
        />
      )}

      {activeTab === "reports" && (
        <ReportsTab showMsg={showMsg} />
      )}

      {activeTab === "account" && (
        <PasswordChangePanel showMsg={showMsg} />
      )}
    </div>
  );
}
