INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES
('student@vtsns.edu.rs', '$2b$10$CcosG1ARI8qmzUZHT6KTJ.n9jTM83.PiT5LgRINkKIJj9/2h1.CdG', 'Test', 'Student', 'student'),
('kolega@vtsns.edu.rs', '$2b$10$CcosG1ARI8qmzUZHT6KTJ.n9jTM83.PiT5LgRINkKIJj9/2h1.CdG', 'Test', 'Kolega', 'student'),
('admin@vtsns.edu.rs', '$2b$10$CcosG1ARI8qmzUZHT6KTJ.n9jTM83.PiT5LgRINkKIJj9/2h1.CdG', 'Test', 'Admin', 'admin');

INSERT INTO subjects (name, year) VALUES
('Programiranje', 1),
('Matematika', 1),
('Baze podataka', 2),
('Web tehnologije', 3);

INSERT INTO books (title, author, subject_id, book_condition, price, owner_id) VALUES
('Osnove programiranja', 'Petar Petrović', 1, 'Polovno', 1200, 1),
('Matematika 1', 'Marko Marković', 2, 'Odlično', 800, 1),
('Baze podataka', 'Ana Anić', 3, 'Kao novo', 1500, 1),
('Web programiranje', 'Jovana Jović', 4, 'Dobro', NULL, 1);

INSERT INTO requests (book_id, requester_id, message) VALUES
(1, 2, 'Zdravo, mogu da preuzmem knjigu u utorak posle predavanja.');
