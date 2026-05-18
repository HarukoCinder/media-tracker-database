# Architecture Notes

The app follows a three-layer structure:

```text
React frontend -> Express REST API -> MySQL database
```

The frontend sends JSON requests to `/api/...` routes. The Express backend handles authentication, authorization, validation, and all database reads/writes. MySQL stores users, media, entries, reviews, libraries, collections, and collection items.

The main reason for this structure is to keep the frontend from directly accessing the database and to keep SQL logic in one backend layer.
