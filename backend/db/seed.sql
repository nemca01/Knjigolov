INSERT INTO users (email, password_hash, first_name, last_name) VALUES
('student@vtsns.edu.rs', '$2b$10$CcosG1ARI8qmzUZHT6KTJ.n9jTM83.PiT5LgRINkKIJj9/2h1.CdG', 'Test', 'Student'),
('kolega@vtsns.edu.rs', '$2b$10$CcosG1ARI8qmzUZHT6KTJ.n9jTM83.PiT5LgRINkKIJj9/2h1.CdG', 'Test', 'Kolega');

INSERT INTO books (title, author, subject, year, book_condition, price, owner_id) VALUES
('Osnove programiranja', 'Petar Petrović', 'Programiranje', 1, 'Polovno', 1200, 1),
('Matematika 1', 'Marko Marković', 'Matematika', 1, 'Odlično', 800, 1),
('Baze podataka', 'Ana Anić', 'Baze podataka', 2, 'Kao novo', 1500, 1),
('Web programiranje', 'Jovana Jović', 'Web tehnologije', 3, 'Dobro', NULL, 1);

INSERT INTO requests (book_id, requester_id, message) VALUES
(1, 2, 'Zdravo, mogu da preuzmem knjigu u utorak posle predavanja.');
