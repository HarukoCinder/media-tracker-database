-- ============================================================
-- MEDIA TRACKER — Phase 5 Additional Sample Data
-- Run this AFTER the Phase 4 media_tracker.sql
-- Brings major tables to 20+ rows each
-- ============================================================

USE media_tracker;

-- ============================================================
-- Additional Users (already have 5, adding 15 more = 20)
-- ============================================================
INSERT INTO User (username, password, email, age, role) VALUES
('sarah_k',     '$2b$10$08IYrpEhu2omHK89ew6a8ez9BVDw.Fm17YO95eGtvOiw5izu9aqPy', 'sarah@example.com',     23, 'user'),
('mike_jones',  '$2b$10$fRPnYzjNYDwe/S5YHm74ju0eAlKVh4yjOCDZciv6/eErdWNFA2bKa', 'mike@example.com',      27, 'user'),
('emily_r',     '$2b$10$21LHftlhI9gVdloq0Duwuu0wZeUkIMT5aRMekEkbdFZaxiF/tSaGy', 'emily@example.com',     20, 'user'),
('alex_t',      '$2b$10$tQens/gVCiBzGlxDG.8/3.J/VmoVBgYaVK6h58/lecl9mSHxIVpc6', 'alex@example.com',      24, 'user'),
('jordan_m',    '$2b$10$vFzaNAwblPPUMed7DCH0AO2WDnUGLzzS8ruUA.St2Zq1ljoGbeafK', 'jordan@example.com',    22, 'user'),
('taylor_s',    '$2b$10$KvWlN22F542JuKtBk5pbVuWvchwABG0kWBmSJGTpD4pzop1hkrgTa', 'taylor@example.com',    26, 'user'),
('chris_w',     '$2b$10$Aohr62/njEJcJFWPLUwkR.gvTrZus/1TsPfVaoL4bs2R/oaSdjdOK', 'chris@example.com',     21, 'user'),
('pat_d',       '$2b$10$VHHqlbycEC16coXiNE2gYOQKMkis4JZk.Hojot5q9QISlJj5JyWRK', 'pat@example.com',       29, 'user'),
('sam_lee',     '$2b$10$wnZ5o6mQvBsOAroZvm9P4uir5TqwDddEpIqAnvv1ZzPdStbTFWg6u', 'sam@example.com',       19, 'user'),
('dana_b',      '$2b$10$nUnItEG2EiikKxthYv4beOVQ0u4gBUTrAtOB86lB7KNhIFbSMwoMW', 'dana@example.com',      25, 'user'),
('nina_h',      '$2b$10$RM7Lcgoda.49rpdmdVz0J.XwZvtS01c4lAkp0zIAfJosxgGLNxmHC', 'nina@example.com',      22, 'user'),
('omar_f',      '$2b$10$stzUHBpcl8OUxwg1jBA0j.402JFnNAaYNdGILC5pxHFBkjtZcQm9C', 'omar@example.com',      28, 'user'),
('lisa_c',      '$2b$10$LgNxzBa8EQMKnNdieq5UTeUmkMGedcmsxf7pOAhgx4kmQVATbzmWi', 'lisa@example.com',      20, 'user'),
('kevin_p',     '$2b$10$x798zINUZsC9Y6i3tH/wtOQmvY/Re8RRByHQ1JXC8Jh9okdt1idrm', 'kevin@example.com',     23, 'user'),
('rachel_g',    '$2b$10$5oa7UlFum.PZ8MmEDFlu7ekA.UQvpgFPfbcddGfSxDEisRUzyWuzC', 'rachel@example.com',    21, 'user');

-- ============================================================
-- Additional Media (already have 5, adding 17 more = 22)
-- ============================================================
INSERT INTO Media (title, media_type, release_date, content_amount, genre, user_ID) VALUES
('Death Note',              'anime',   '2006-10-04', 37,  'Thriller',    1),
('One Piece',               'anime',   '1999-10-20', 1100,'Adventure',   1),
('Fullmetal Alchemist',     'anime',   '2009-04-05', 64,  'Action',      2),
('The Shawshank Redemption','movie',   '1994-09-23', 1,   'Drama',       3),
('Inception',               'movie',   '2010-07-16', 1,   'Sci-Fi',      4),
('Parasite',                'movie',   '2019-05-30', 1,   'Thriller',    5),
('The Office',              'tv_show', '2005-03-24', 201, 'Comedy',      6),
('Stranger Things',         'tv_show', '2016-07-15', 34,  'Sci-Fi',      7),
('Game of Thrones',         'tv_show', '2011-04-17', 73,  'Fantasy',     8),
('1984',                    'book',    '1949-06-08', 328, 'Dystopian',   9),
('Dune',                    'book',    '1965-08-01', 412, 'Sci-Fi',      10),
('The Hobbit',              'book',    '1937-09-21', 310, 'Fantasy',     11),
('Hades',                   'game',    '2020-09-17', 50,  'Roguelike',   12),
('Zelda: Tears of the Kingdom','game', '2023-05-12', 80,  'Adventure',   13),
('Persona 5',               'game',    '2016-09-15', 100, 'JRPG',        14),
('Cyberpunk 2077',          'game',    '2020-12-10', 60,  'RPG',         15),
('Your Name',               'movie',   '2016-08-26', 1,   'Romance',     1);

-- ============================================================
-- Additional UserMediaEntry (already have 5, adding 29 more = 34)
-- ============================================================
INSERT INTO UserMediaEntry (user_ID, media_ID, status, progress_pct, started_at, completed_at) VALUES
(1, 6,  'completed',   100, '2023-05-01', '2023-06-10'),
(1, 22, 'completed',   100, '2024-08-01', '2024-08-01'),
(2, 7,  'in_progress',  60, '2025-01-10', NULL),
(2, 8,  'completed',   100, '2024-03-01', '2024-03-15'),
(3, 9,  'completed',   100, '2024-07-01', '2024-07-20'),
(3, 10, 'in_progress',  30, '2025-02-15', NULL),
(4, 11, 'planning',      0, NULL,          NULL),
(5, 12, 'completed',   100, '2024-09-01', '2024-09-10'),
(6, 13, 'in_progress',  75, '2025-01-01', NULL),
(7, 14, 'completed',   100, '2024-06-01', '2024-06-05'),
(8, 15, 'in_progress',  40, '2025-03-01', NULL),
(9, 16, 'completed',   100, '2024-11-01', '2024-12-01'),
(10, 17,'completed',   100, '2024-04-01', '2024-04-15'),
(11, 18,'in_progress',  50, '2025-02-01', NULL),
(12, 19,'completed',   100, '2024-10-01', '2024-11-15'),
(13, 20,'in_progress',  25, '2025-03-10', NULL),
(14, 21,'completed',   100, '2024-08-20', '2024-09-30');

-- More shared media entries so reports have useful rating averages
INSERT INTO UserMediaEntry (user_ID, media_ID, status, progress_pct, started_at, completed_at) VALUES
(7,  1,  'completed',   100, '2024-02-01', '2024-04-01'),
(8,  1,  'completed',   100, '2024-03-10', '2024-05-02'),
(9,  2,  'completed',   100, '2024-01-12', '2024-02-20'),
(10, 2,  'completed',   100, '2024-04-04', '2024-05-12'),
(11, 6,  'completed',   100, '2024-06-01', '2024-06-20'),
(12, 6,  'completed',   100, '2024-07-02', '2024-07-22'),
(13, 10, 'completed',   100, '2024-08-01', '2024-08-01'),
(14, 10, 'completed',   100, '2024-09-05', '2024-09-05'),
(15, 12, 'completed',   100, '2024-10-01', '2024-10-20'),
(16, 12, 'completed',   100, '2024-11-12', '2024-12-01'),
(17, 18, 'completed',   100, '2024-03-03', '2024-03-25'),
(18, 18, 'completed',   100, '2024-04-09', '2024-05-01');

-- ============================================================
-- Additional Reviews (already have 5, adding 27 more = 32)
-- ============================================================
INSERT INTO Review (entry_ID, Comment, Title, Likes, Rating) VALUES
(6,  'Death Note kept me on the edge the whole time.',      'Brilliant Cat and Mouse',  38, 3),
(7,  'Your Name is gorgeous, even if the ending felt a little rushed.', 'Beautiful But Quick', 29, 3),
(8,  'One Piece is fun, but it takes a lot of patience to get moving.', 'Huge Adventure',      44, 2),
(9,  'Fullmetal Alchemist has a strong story and a great cast.',        'Strong All Around',   51, 4),
(10, 'The Shawshank Redemption is moving and easy to recommend.',       'Earned Classic',      35, 3),
(11, 'Inception is clever and memorable, but a little cold emotionally.','Smart Sci-Fi',       60, 4),
(13, 'The Office is comfort TV with a few uneven stretches.',           'Reliable Comfort',    22, 4),
(15, 'This show gets alot of praise but is so overrated its crazy.',   'Overrated trash',      40, 1),
(17, 'Dune builds a fascinating world, even when it moves slowly.',     'Dense Sci-Fi',        18, 3),
(18, 'The Hobbit is charming and still feels like a cozy adventure.',   'Cozy Fantasy',        33, 4),
(19, 'Hades is endlessly replayable and easy to come back to.',         'Addictive Gameplay',  47, 4),
(20, 'Tears of the Kingdom is creative, but it can feel overwhelming.', 'Huge Sandbox',        41, 3),
(21, 'Persona 5 has style for days, even if it runs long.',             'Dripping With Style', 25, 4),
(22, 'Cyberpunk got better after patches, but still feels uneven.',     'Redemption Arc',      55, 3),
(12, 'Parasite is tense, sharp, and worth watching closely.',           'Sharp Thriller',      30, 3);

-- Extra reviews for shared media, tied to the entries above
INSERT INTO Review (entry_ID, Comment, Title, Likes, Rating) VALUES
(23, 'Strong start, but the ending did not land for me.',    'Great Until the End',      14, 3),
(24, 'Still intense and memorable on a rewatch.',            'Worth the Hype',           19, 4),
(25, 'Amazing acting, but slower than I expected.',          'Good But Heavy',           11, 3),
(26, 'Every episode pulled me into the next one.',           'Could Not Stop Watching',  24, 4),
(27, 'Clever and tense, but a little too dramatic sometimes.','Almost Perfect',          16, 4),
(28, 'The premise is great, but the second half dragged.',   'Uneven Ride',              10, 1),
(29, 'The visuals and soundtrack make it unforgettable.',    'Dream Logic Done Right',   21, 5),
(30, 'Fun idea, but it felt colder than I wanted.',          'Interesting Not Favorite',  8, 3),
(31, 'Funny comfort show with a few rough patches.',         'Reliable Comfort TV',      17, 4),
(32, 'Some jokes aged poorly, but the cast is still great.', 'Mixed But Funny',          13, 3),
(33, 'Fast, stylish, and easy to keep coming back to.',      'One More Run',             28, 5),
(34, 'Great combat loop, but not totally my genre.',         'Fun In Bursts',            12, 4);

-- ============================================================
-- Additional Libraries (already have 5, adding 5 more = 10)
-- ============================================================
INSERT INTO Library (user_ID, name) VALUES
(6,  'Sarah Watch List'),
(7,  'Mike Media Hub'),
(8,  'Emily Shelf'),
(9,  'Alex Archive'),
(10, 'Jordan Library');

-- ============================================================
-- Additional Collections (already have 5, adding 5 more = 10)
-- ============================================================
INSERT INTO Collection (user_ID, library_ID, name, description) VALUES
(6,  6, 'Comedy Gold',       'Funniest shows and movies'),
(7,  7, 'Sci-Fi Picks',      'Best science fiction media'),
(8,  8, 'Fantasy Shelf',     'All things fantasy'),
(9,  9, 'Must-Read Books',   'Essential reading list'),
(10, 10,'Gaming Queue',      'Games to play next');

-- ============================================================
-- Additional CollectionItems (already have 5, adding 5 more = 10)
-- ============================================================
INSERT INTO CollectionItem (collection_ID, entry_ID, position) VALUES
(6,  12, 1),
(7,  13, 1),
(8,  14, 1),
(9,  15, 1),
(10, 18, 1);
