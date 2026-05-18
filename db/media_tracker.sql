-- ============================================================
-- MEDIA TRACKER DATABASE — RESET SCRIPT
-- Recreates all tables and repopulates default sample data
-- password for test user is pass123 (and almost all sample data)
-- ============================================================

CREATE DATABASE IF NOT EXISTS media_tracker;
USE media_tracker;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `CollectionItem`;
DROP TABLE IF EXISTS `Collection`;
DROP TABLE IF EXISTS `Library`;
DROP TABLE IF EXISTS `Review`;
DROP TABLE IF EXISTS `UserMediaEntry`;
DROP TABLE IF EXISTS `Media`;
DROP TABLE IF EXISTS `User`;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- TABLES
-- ============================================================

CREATE TABLE `User` (
    user_ID       INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password      VARCHAR(255) NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    age           INT,
    role          VARCHAR(20)  NOT NULL DEFAULT 'user'
);

CREATE TABLE `Media` (
    media_ID        INT AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    media_type      VARCHAR(20)  NOT NULL,
    release_date    DATE,
    update_at       DATETIME     DEFAULT CURRENT_TIMESTAMP,
    content_amount  INT,
    genre           VARCHAR(100),
    user_ID         INT NOT NULL,
    FOREIGN KEY (user_ID) REFERENCES `User`(user_ID)
);

CREATE TABLE `UserMediaEntry` (
    entry_ID       INT AUTO_INCREMENT PRIMARY KEY,
    user_ID        INT NOT NULL,
    media_ID       INT NOT NULL,
    status         VARCHAR(20)  NOT NULL DEFAULT 'planning',
    progress_pct   INT          DEFAULT 0,
    started_at     DATE,
    completed_at   DATE,
    created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_ID, media_ID),
    CHECK (progress_pct BETWEEN 0 AND 100),
    FOREIGN KEY (user_ID) REFERENCES `User`(user_ID),
    FOREIGN KEY (media_ID) REFERENCES `Media`(media_ID)
);

CREATE TABLE `Review` (
    Review_ID    INT AUTO_INCREMENT PRIMARY KEY,
    entry_ID     INT NOT NULL,
    Comment      TEXT,
    Title        VARCHAR(200),
    Likes        INT          DEFAULT 0,
    Rating       INT          NOT NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    edited_at    DATETIME     DEFAULT NULL,
    UNIQUE (entry_ID),
    CHECK (Rating BETWEEN 1 AND 5),
    CHECK (edited_at IS NULL OR edited_at >= created_at),
    FOREIGN KEY (entry_ID) REFERENCES `UserMediaEntry`(entry_ID)
);

CREATE TABLE `Library` (
    library_ID   INT AUTO_INCREMENT PRIMARY KEY,
    user_ID      INT NOT NULL,
    name         VARCHAR(100) NOT NULL,
    FOREIGN KEY (user_ID) REFERENCES `User`(user_ID)
);

CREATE TABLE `Collection` (
    collection_ID  INT AUTO_INCREMENT PRIMARY KEY,
    user_ID        INT NOT NULL,
    library_ID     INT NOT NULL,
    name           VARCHAR(100) NOT NULL,
    description    TEXT,
    FOREIGN KEY (user_ID) REFERENCES `User`(user_ID),
    FOREIGN KEY (library_ID) REFERENCES `Library`(library_ID)
);

CREATE TABLE `CollectionItem` (
    item_ID        INT AUTO_INCREMENT PRIMARY KEY,
    collection_ID  INT NOT NULL,
    entry_ID       INT NOT NULL,
    position       INT DEFAULT 0,
    UNIQUE (collection_ID, entry_ID),
    FOREIGN KEY (collection_ID) REFERENCES `Collection`(collection_ID),
    FOREIGN KEY (entry_ID) REFERENCES `UserMediaEntry`(entry_ID)
);

-- ============================================================
-- DEFAULT SAMPLE DATA
-- ============================================================

INSERT INTO `User` (username, password, email, age, role) VALUES
('demo_admin', '$2b$10$05Ax8bPYUFUYDF2Tv3vq4u7OeAucTrvhzoK7utYZnbu20A9CXSQau', 'demo_admin@example.com', 22, 'admin'),
('demo_user1', '$2b$10$0PoUuLnJDk4u4nI9PDmcFef.tGGT7JOz0uutmWg67f67UCCUY4J7S', 'demo_user1@example.com', 21, 'user'),
('demo_user2', '$2b$10$ltaegJoHzYXygHKYtXzcheBx6DWqgpmUiFGxPvMO9EL6LxVAssOYO', 'demo_user2@example.com', 21, 'user'),
('demo_admin2','$2b$10$S/PtqcjHYmZ6Nxe5Np0UiOoOdpXzsbzW3k9YJCC1r7f5cUyQr15qG', 'demo_admin2@example.com', 22, 'admin'),
('testuser5',  '$2b$10$/xW7RNyJLrh6pkxYEWSZdeBprrwfPVM87s7atfb0Z5z58Tb8gdwum', 'test5@example.com',     25, 'user'),
('testAdmin',  '$2b$10$zISucJKVvYktZhmBFo0AyO6aSAZfTVNaqyzJ8pmrkG9F3EEz2j2cy', 'yonaTest@example.com',     25, 'admin');
INSERT INTO `Media` (title, media_type, release_date, content_amount, genre, user_ID) VALUES
('Attack on Titan',  'anime',   '2013-04-07', 87,  'Action',   1),
('Breaking Bad',     'tv_show', '2008-01-20', 62,  'Drama',    1),
('The Great Gatsby', 'book',    '1925-04-10', 180, 'Classic',  2),
('Elden Ring',       'game',    '2022-02-25', 100, 'RPG',      3),
('Spirited Away',    'movie',   '2001-07-20', 1,   'Fantasy',  4);

INSERT INTO `UserMediaEntry` (user_ID, media_ID, status, progress_pct, started_at, completed_at) VALUES
(1, 1, 'completed',   100, '2024-01-10', '2024-03-15'),
(1, 2, 'in_progress',  70, '2025-01-05', NULL),
(2, 3, 'completed',   100, '2024-06-01', '2024-06-20'),
(3, 4, 'in_progress',  45, '2025-02-01', NULL),
(4, 5, 'completed',   100, '2024-12-01', '2024-12-01');

INSERT INTO `Review` (entry_ID, Comment, Title, Likes, Rating) VALUES
(1, 'One of the best anime ever made.',              'A Masterpiece',          42, 5),
(3, 'Fitzgerald captures the American Dream.',        'A Classic for a Reason', 18, 3),
(5, 'Beautiful animation from Studio Ghibli.',        'Pure Magic',             33, 4),
(4, 'Incredibly deep open world.',                    'Endless Exploration',    27, 5),
(2, 'Best TV drama of all time.',                     'Gripping',               55, 5);

INSERT INTO `Library` (user_ID, name) VALUES
(1, 'Demo Main Library'),
(2, 'Demo Watchlist'),
(3, 'Demo Favorites'),
(4, 'Demo Collection Hub'),
(5, 'Test Library');

INSERT INTO `Collection` (user_ID, library_ID, name, description) VALUES
(1, 1, 'Top Anime',          'My all-time favorite anime'),
(1, 1, 'Currently Watching', 'Shows I am watching right now'),
(2, 2, 'Books to Read',      'Reading list for 2025'),
(3, 3, 'Game Backlog',       'Games I need to finish'),
(4, 4, 'Studio Ghibli',      'All Ghibli films ranked');

INSERT INTO `CollectionItem` (collection_ID, entry_ID, position) VALUES
(1, 1, 1),
(2, 2, 1),
(3, 3, 1),
(4, 4, 1),
(5, 5, 1);
