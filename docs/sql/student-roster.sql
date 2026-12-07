-- =============================================================================
-- BDE Stanislas Cannes 2026-2027 — Private Student Roster Auto-Approval & Public Forms
-- 1. Stores the 349 students in private.student_roster (NOT publicly accessible).
-- 2. Automatically approves (status = 'approved') & sets adhesion_status + class_track
--    whenever a student signs up or updates their name on /bienvenue.
-- 3. Allows public (no-login) submissions on public.form_submissions for volunteering forms.
-- =============================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function public.normalize_student_name(_val text)
returns text
language sql
immutable
set search_path = public
as $$
  select regexp_replace(
    translate(
      lower(coalesce(_val, '')),
      'àâäáãåçéèêëíìîïñóòôöõúùûüýÿæœ',
      'aaaaaaceeeeiiiinooooouuuuyyao'
    ),
    '[^a-z]',
    '',
    'g'
  );
$$;

create table if not exists private.student_roster (
  id serial primary key,
  class_track text not null,
  last_name text not null,
  first_name text not null,
  norm_last_name text not null,
  norm_first_name text not null,
  adhesion_status boolean not null default false,
  gender text not null default 'M',
  unique (norm_first_name, norm_last_name)
);

truncate table private.student_roster restart identity;

insert into private.student_roster (class_track, last_name, first_name, norm_last_name, norm_first_name, adhesion_status, gender) values
  ('BL1', 'BARAZNA', 'Romain', 'barazna', 'romain', false, 'M'),
  ('BL1', 'BARDIN', 'EMMA', 'bardin', 'emma', true, 'F'),
  ('BL1', 'BELOUALI', 'Rym', 'belouali', 'rym', true, 'F'),
  ('BL1', 'BEN CHEKROUN', 'Nassim', 'benchekroun', 'nassim', false, 'M'),
  ('BL1', 'BENGAYOU', 'Majda', 'bengayou', 'majda', true, 'F'),
  ('BL1', 'BESSE', 'Martin', 'besse', 'martin', false, 'M'),
  ('BL1', 'BLANC', 'Alexia', 'blanc', 'alexia', true, 'F'),
  ('BL1', 'COUSIN', 'Romane', 'cousin', 'romane', false, 'F'),
  ('BL1', 'DAVAL', 'Inès', 'daval', 'ines', true, 'F'),
  ('BL1', 'DAYET', 'CHLOE', 'dayet', 'chloe', true, 'F'),
  ('BL1', 'DI LUNA', 'Manon', 'diluna', 'manon', true, 'F'),
  ('BL1', 'DISSANE', 'Gabriel', 'dissane', 'gabriel', false, 'M'),
  ('BL1', 'DUMAS', 'Clara', 'dumas', 'clara', true, 'F'),
  ('BL1', 'FABRETTI', 'Capucine', 'fabretti', 'capucine', true, 'F'),
  ('BL1', 'FAURE-SCÉMAMA', 'Vincent', 'faurescemama', 'vincent', false, 'M'),
  ('BL1', 'GOUYER', 'Raphaël', 'gouyer', 'raphael', true, 'M'),
  ('BL1', 'HAMES', 'Jeanne', 'hames', 'jeanne', false, 'F'),
  ('BL1', 'HUIAN', 'Cristian-Gabriel', 'huian', 'cristiangabriel', false, 'M'),
  ('BL1', 'IDOMENEE', 'Ilana', 'idomenee', 'ilana', false, 'F'),
  ('BL1', 'INTERLIGATOR', 'Ilana', 'interligator', 'ilana', false, 'F'),
  ('BL1', 'LACROIX', 'Layla', 'lacroix', 'layla', false, 'F'),
  ('BL1', 'LOCHIN', 'Neïla', 'lochin', 'neila', false, 'F'),
  ('BL1', 'LOUP', 'Louise', 'loup', 'louise', true, 'F'),
  ('BL1', 'MANZON', 'ISABELLE', 'manzon', 'isabelle', true, 'F'),
  ('BL1', 'MEDDEB', 'Kenza', 'meddeb', 'kenza', false, 'F'),
  ('BL1', 'MICHELON', 'Sarah', 'michelon', 'sarah', false, 'F'),
  ('BL1', 'MORINI', 'Charlotte', 'morini', 'charlotte', true, 'F'),
  ('BL1', 'NADAL LICONA', 'Pablo', 'nadallicona', 'pablo', true, 'M'),
  ('BL1', 'NAVARRO-OTALORA', 'Guillaume', 'navarrootalora', 'guillaume', false, 'M'),
  ('BL1', 'PAYAN', 'Pia', 'payan', 'pia', false, 'F'),
  ('BL1', 'PERETTI--SIMON', 'Vahinea', 'perettisimon', 'vahinea', false, 'F'),
  ('BL1', 'PERINI', 'Elisa', 'perini', 'elisa', true, 'F'),
  ('BL1', 'REGNIER--CASSIER', 'Héloïse', 'regniercassier', 'heloise', true, 'F'),
  ('BL1', 'THIERY', 'Coralie', 'thiery', 'coralie', true, 'F'),
  ('BL1', 'TONCHEVA', 'Nikole', 'toncheva', 'nikole', true, 'F'),
  ('BL1', 'VIGNON', 'Camille', 'vignon', 'camille', true, 'F'),
  ('BL1', 'WISNIEWSKI', 'Maria', 'wisniewski', 'maria', true, 'F'),
  ('BL2', 'BOYER', 'Pierre', 'boyer', 'pierre', false, 'M'),
  ('BL2', 'CHANE', 'Ilyes', 'chane', 'ilyes', false, 'M'),
  ('BL2', 'CHEVALLIER', 'Lenna', 'chevallier', 'lenna', false, 'F'),
  ('BL2', 'CHIROUSE', 'Eva', 'chirouse', 'eva', true, 'F'),
  ('BL2', 'DOMINICI', 'Maëva', 'dominici', 'maeva', true, 'F'),
  ('BL2', 'DOMPÉ', 'Gabriel', 'dompe', 'gabriel', false, 'M'),
  ('BL2', 'EYMARD--BRUN', 'Mady', 'eymardbrun', 'mady', false, 'F'),
  ('BL2', 'FAYA', 'Lou-anne', 'faya', 'louanne', false, 'F'),
  ('BL2', 'FRANCILLON', 'Clémentine', 'francillon', 'clementine', true, 'F'),
  ('BL2', 'GATTINI', 'Cynthia', 'gattini', 'cynthia', false, 'F'),
  ('BL2', 'GIROUD', 'Susan', 'giroud', 'susan', true, 'F'),
  ('BL2', 'GLONDU-ZARBA', 'Gabin', 'glonduzarba', 'gabin', true, 'M'),
  ('BL2', 'HABCHI', 'Mira', 'habchi', 'mira', true, 'F'),
  ('BL2', 'HADOUR', 'Laura', 'hadour', 'laura', true, 'F'),
  ('BL2', 'KOSHELEV', 'Anastassia', 'koshelev', 'anastassia', true, 'F'),
  ('BL2', 'LAURES', 'Nathan', 'laures', 'nathan', false, 'M'),
  ('BL2', 'LEMOING', 'Elea', 'lemoing', 'elea', true, 'F'),
  ('BL2', 'LERAS', 'Lilian', 'leras', 'lilian', false, 'M'),
  ('BL2', 'MARQUES', 'Mickaëla', 'marques', 'mickaela', true, 'F'),
  ('BL2', 'MARTELLI-CUCCHI', 'Thea', 'martellicucchi', 'thea', true, 'F'),
  ('BL2', 'MERLOT', 'Chloe', 'merlot', 'chloe', false, 'F'),
  ('BL2', 'MEULENBELT ZUMER', 'Alice', 'meulenbeltzumer', 'alice', true, 'F'),
  ('BL2', 'MSIHID', 'Nathan', 'msihid', 'nathan', false, 'M'),
  ('BL2', 'PONCEAU', 'Clara', 'ponceau', 'clara', true, 'F'),
  ('BL2', 'POUDERON', 'Emma', 'pouderon', 'emma', false, 'F'),
  ('BL2', 'RIVOIRE', 'Cillian', 'rivoire', 'cillian', true, 'M'),
  ('BL2', 'SANDRIN', 'Bruno', 'sandrin', 'bruno', false, 'M'),
  ('BL2', 'SCHAUMASSE', 'Auriane', 'schaumasse', 'auriane', false, 'F'),
  ('BL2', 'THEPAUT', 'Solene', 'thepaut', 'solene', false, 'F'),
  ('ECG1', 'AIT AHMED', 'Ahmed', 'aitahmed', 'ahmed', true, 'M'),
  ('ECG1', 'BALOCHE-SOULIER', 'Alexian', 'balochesoulier', 'alexian', true, 'M'),
  ('ECG1', 'BARTHELEMY', 'Baptiste', 'barthelemy', 'baptiste', false, 'M'),
  ('ECG1', 'BENNANI', 'Mohamed kamil', 'bennani', 'mohamedkamil', false, 'M'),
  ('ECG1', 'BERNA', 'Louise', 'berna', 'louise', false, 'F'),
  ('ECG1', 'BETRON', 'Clemence', 'betron', 'clemence', false, 'F'),
  ('ECG1', 'BOISSIER', 'Emmy', 'boissier', 'emmy', true, 'F'),
  ('ECG1', 'CATTANI', 'Cesar', 'cattani', 'cesar', true, 'M'),
  ('ECG1', 'CILIENTO', 'Manon', 'ciliento', 'manon', true, 'F'),
  ('ECG1', 'CLERC', 'Nina', 'clerc', 'nina', false, 'F'),
  ('ECG1', 'CONTI', 'Noe', 'conti', 'noe', true, 'M'),
  ('ECG1', 'CROMBECQUE--LEFRANC', 'Naïa', 'crombecquelefranc', 'naia', true, 'F'),
  ('ECG1', 'CURY--BIANCHI', 'Flaubert', 'curybianchi', 'flaubert', false, 'M'),
  ('ECG1', 'DE LIÈGE', 'Oscar', 'deliege', 'oscar', true, 'M'),
  ('ECG1', 'DELPON', 'Milo', 'delpon', 'milo', true, 'M'),
  ('ECG1', 'DUPUY', 'Gaelle', 'dupuy', 'gaelle', true, 'F'),
  ('ECG1', 'DURAND', 'Elisa', 'durand', 'elisa', true, 'F'),
  ('ECG1', 'GAUTIER', 'Gaspard', 'gautier', 'gaspard', true, 'M'),
  ('ECG1', 'GOUSSEAU', 'Chloe', 'gousseau', 'chloe', false, 'F'),
  ('ECG1', 'GRANGER', 'Corto', 'granger', 'corto', true, 'M'),
  ('ECG1', 'GUERDIN', 'EMILIO', 'guerdin', 'emilio', false, 'M'),
  ('ECG1', 'HEITZ', 'Loane', 'heitz', 'loane', true, 'F'),
  ('ECG1', 'KLETZLEN', 'Théo', 'kletzlen', 'theo', false, 'M'),
  ('ECG1', 'KROTCHENKO HARTEMANN', 'Artem', 'krotchenkohartemann', 'artem', false, 'M'),
  ('ECG1', 'KUHN', 'Marine', 'kuhn', 'marine', false, 'F'),
  ('ECG1', 'LE BERRE', 'Tymeo', 'leberre', 'tymeo', true, 'M'),
  ('ECG1', 'LE GALLIC', 'Pierre', 'legallic', 'pierre', true, 'M'),
  ('ECG1', 'MAGRIS', 'Francesco', 'magris', 'francesco', true, 'M'),
  ('ECG1', 'MUNIER', 'Sacha', 'munier', 'sacha', false, 'M'),
  ('ECG1', 'NEGRE-ALBERT', 'Oscar', 'negrealbert', 'oscar', true, 'M'),
  ('ECG1', 'OGLIASTRO', 'Antoine-marie', 'ogliastro', 'antoinemarie', true, 'M'),
  ('ECG1', 'PAGEAULT', 'Jodie', 'pageault', 'jodie', true, 'F'),
  ('ECG1', 'PERDEREAU', 'Adam', 'perdereau', 'adam', true, 'M'),
  ('ECG1', 'PERES', 'Nora', 'peres', 'nora', true, 'F'),
  ('ECG1', 'POUSSE', 'Noah', 'pousse', 'noah', false, 'M'),
  ('ECG1', 'RICCINI CLERC', 'Ambre', 'ricciniclerc', 'ambre', false, 'F'),
  ('ECG1', 'RING', 'Rachel', 'ring', 'rachel', true, 'F'),
  ('ECG1', 'ROUSSE', 'Pauline', 'rousse', 'pauline', true, 'F'),
  ('ECG1', 'RUDEAU', 'Nicolas', 'rudeau', 'nicolas', true, 'M'),
  ('ECG1', 'SARO', 'Matthieu', 'saro', 'matthieu', true, 'M'),
  ('ECG1', 'SCHULZ', 'Ninon', 'schulz', 'ninon', true, 'F'),
  ('ECG1', 'SEILLER', 'Oriane', 'seiller', 'oriane', true, 'F'),
  ('ECG1', 'SETITI', 'Anna', 'setiti', 'anna', false, 'F'),
  ('ECG1', 'TABUTO', 'Paul', 'tabuto', 'paul', false, 'M'),
  ('ECG1', 'TELLIER', 'Maxence', 'tellier', 'maxence', true, 'M'),
  ('ECG1', 'TSUJIMOTO--BEBIN', 'Hatsune', 'tsujimotobebin', 'hatsune', false, 'F'),
  ('ECG1', 'VALROFF', 'Tom', 'valroff', 'tom', true, 'M'),
  ('ECG1', 'VANDAMME', 'Alix', 'vandamme', 'alix', false, 'F'),
  ('ECG1', 'VERMAND', 'Marie-lou', 'vermand', 'marielou', true, 'F'),
  ('ECG1', 'VORTICE', 'Rafael', 'vortice', 'rafael', true, 'M'),
  ('ECG2', 'ANDRIANI', 'Lisie', 'andriani', 'lisie', false, 'F'),
  ('ECG2', 'AYMONIN', 'Albane', 'aymonin', 'albane', true, 'F'),
  ('ECG2', 'BERNARDI', 'Elzear', 'bernardi', 'elzear', false, 'M'),
  ('ECG2', 'BERNHEIM', 'Samuel', 'bernheim', 'samuel', false, 'M'),
  ('ECG2', 'BOKIAS', 'Sacha', 'bokias', 'sacha', false, 'M'),
  ('ECG2', 'BRIGNOLLES', 'Mathilde', 'brignolles', 'mathilde', false, 'F'),
  ('ECG2', 'CATHERINE', 'Stella', 'catherine', 'stella', true, 'F'),
  ('ECG2', 'D''ALESSANDRO', 'Constance', 'dalessandro', 'constance', true, 'F'),
  ('ECG2', 'DAUGNEAU--CERUTTI', 'Charlotte', 'daugneaucerutti', 'charlotte', false, 'F'),
  ('ECG2', 'DE MARIA', 'Baptiste', 'demaria', 'baptiste', true, 'M'),
  ('ECG2', 'DEFLANDRE', 'Tiloé', 'deflandre', 'tiloe', false, 'M'),
  ('ECG2', 'DUCHAMP', 'Ethan', 'duchamp', 'ethan', false, 'M'),
  ('ECG2', 'EL YOUSFI', 'Yanis', 'elyousfi', 'yanis', false, 'M'),
  ('ECG2', 'EXCOFFIER', 'Lucas', 'excoffier', 'lucas', false, 'M'),
  ('ECG2', 'FENDI', 'Edouard', 'fendi', 'edouard', true, 'M'),
  ('ECG2', 'GALLIER--ANDREIS', 'Charlotte', 'gallierandreis', 'charlotte', false, 'F'),
  ('ECG2', 'GAUTHE', 'Adam', 'gauthe', 'adam', false, 'M'),
  ('ECG2', 'GHENASSIA-RODA', 'Nathan', 'ghenassiaroda', 'nathan', false, 'M'),
  ('ECG2', 'GONALONS', 'Tom', 'gonalons', 'tom', false, 'M'),
  ('ECG2', 'GONZALEZ', 'Marie', 'gonzalez', 'marie', true, 'F'),
  ('ECG2', 'GRACIAS', 'Jeremy', 'gracias', 'jeremy', true, 'M'),
  ('ECG2', 'LABOUREL', 'Lenny', 'labourel', 'lenny', false, 'M'),
  ('ECG2', 'LACHENAIT--EDOUARD', 'Kerwann', 'lachenaitedouard', 'kerwann', false, 'M'),
  ('ECG2', 'LUIZET', 'Maël', 'luizet', 'mael', false, 'M'),
  ('ECG2', 'MELKI', 'CLARA', 'melki', 'clara', false, 'F'),
  ('ECG2', 'MORADPOUR', 'MAXIME', 'moradpour', 'maxime', false, 'M'),
  ('ECG2', 'MORO', 'Raphaël', 'moro', 'raphael', false, 'M'),
  ('ECG2', 'PAITIER', 'Pablo', 'paitier', 'pablo', false, 'M'),
  ('ECG2', 'PERRIN', 'Nathan', 'perrin', 'nathan', true, 'M'),
  ('ECG2', 'PESCE ARNAUD', 'Stanislas', 'pescearnaud', 'stanislas', false, 'M'),
  ('ECG2', 'PIERRE', 'Louanne', 'pierre', 'louanne', true, 'F'),
  ('ECG2', 'RALLO', 'Paul', 'rallo', 'paul', false, 'M'),
  ('ECG2', 'RAZIN', 'Lea', 'razin', 'lea', true, 'F'),
  ('ECG2', 'RIBON', 'Julia', 'ribon', 'julia', true, 'F'),
  ('ECG2', 'RICHARD', 'Alban', 'richard', 'alban', false, 'M'),
  ('ECG2', 'ROSE', 'Lorenzo', 'rose', 'lorenzo', false, 'M'),
  ('ECG2', 'ROUCHEYROLLES', 'Nino', 'roucheyrolles', 'nino', true, 'M'),
  ('ECG2', 'ROUÉ', 'Pauline', 'roue', 'pauline', false, 'F'),
  ('ECG2', 'SCOTTO DI VETTIMO', 'Silvio', 'scottodivettimo', 'silvio', false, 'M'),
  ('ECG2', 'STIE', 'Clelia', 'stie', 'clelia', true, 'F'),
  ('ECG2', 'VERDIER', 'Pauline', 'verdier', 'pauline', false, 'F'),
  ('ECG2', 'WALCH', 'Yann', 'walch', 'yann', false, 'M'),
  ('MP', 'AURIBAULT', 'COLINE', 'auribault', 'coline', false, 'F'),
  ('MP', 'BELLONDRADE', 'Hélio', 'bellondrade', 'helio', false, 'M'),
  ('MP', 'BERGER', 'Sarah', 'berger', 'sarah', false, 'F'),
  ('MP', 'BONO', 'Louis', 'bono', 'louis', true, 'M'),
  ('MP', 'BOZZETTI', 'Antoine', 'bozzetti', 'antoine', false, 'M'),
  ('MP', 'CATTIN', 'Alexandre', 'cattin', 'alexandre', false, 'M'),
  ('MP', 'CIANCHETTI', 'Giovanne', 'cianchetti', 'giovanne', false, 'M'),
  ('MP', 'DE MAINTENANT', 'Alexandre', 'demaintenant', 'alexandre', false, 'M'),
  ('MP', 'DELCOURT', 'Bastien', 'delcourt', 'bastien', true, 'M'),
  ('MP', 'DUWELZ', 'Clement', 'duwelz', 'clement', false, 'M'),
  ('MP', 'ERHART PETIT', 'Lou', 'erhartpetit', 'lou', true, 'F'),
  ('MP', 'FRANCOIS', 'Quentin', 'francois', 'quentin', true, 'M'),
  ('MP', 'GAUTHERON', 'Jules', 'gautheron', 'jules', true, 'M'),
  ('MP', 'GAZZI', 'Sayan', 'gazzi', 'sayan', false, 'M'),
  ('MP', 'GENGA', 'Gianni', 'genga', 'gianni', true, 'M'),
  ('MP', 'KRISHTAFENKO', 'Arsène', 'krishtafenko', 'arsene', false, 'M'),
  ('MP', 'LACHHAB', 'Manèle', 'lachhab', 'manele', false, 'F'),
  ('MP', 'LANDES-HENRIQUES', 'Thomas', 'landeshenriques', 'thomas', true, 'M'),
  ('MP', 'LE LANNOU', 'Arthur', 'lelannou', 'arthur', false, 'M'),
  ('MP', 'LECLERC', 'Martin', 'leclerc', 'martin', false, 'M'),
  ('MP', 'LEGRIS', 'ROMANE', 'legris', 'romane', false, 'F'),
  ('MP', 'MARET', 'Simon', 'maret', 'simon', false, 'M'),
  ('MP', 'PEYRE', 'Julia', 'peyre', 'julia', true, 'F'),
  ('MP', 'PHILIPPE', 'Julia', 'philippe', 'julia', true, 'F'),
  ('MP', 'SAUNIER', 'Ilan', 'saunier', 'ilan', true, 'M'),
  ('MP', 'SEEGMULLER', 'Niels', 'seegmuller', 'niels', false, 'M'),
  ('MP', 'SERVAJEAN SPERANZA', 'Esteban', 'servajeansperanza', 'esteban', true, 'M'),
  ('MP', 'TEULER', 'Sacha', 'teuler', 'sacha', false, 'M'),
  ('MP', 'THOMASSIN', 'Victor', 'thomassin', 'victor', false, 'M'),
  ('MP', 'VALENTE', 'Théo', 'valente', 'theo', false, 'M'),
  ('MP', 'ZOCCOLA', 'Keira', 'zoccola', 'keira', true, 'F'),
  ('MPSI', 'AGAËSSE', 'Lily-rose', 'agaesse', 'lilyrose', false, 'F'),
  ('MPSI', 'BIELAWSKI', 'Paul', 'bielawski', 'paul', true, 'M'),
  ('MPSI', 'BORIE', 'Arthur', 'borie', 'arthur', true, 'M'),
  ('MPSI', 'BOUKEF', 'Maia', 'boukef', 'maia', true, 'F'),
  ('MPSI', 'CAUJOLLE', 'Antoine', 'caujolle', 'antoine', true, 'M'),
  ('MPSI', 'CORNU', 'Édéna', 'cornu', 'edena', true, 'F'),
  ('MPSI', 'D''AVOUT', 'Mila', 'davout', 'mila', true, 'F'),
  ('MPSI', 'DA SILVA VIEIRA', 'Lyana', 'dasilvavieira', 'lyana', true, 'F'),
  ('MPSI', 'DELMAS', 'Aurelien', 'delmas', 'aurelien', true, 'M'),
  ('MPSI', 'DEMAERTELAERE', 'Hugo', 'demaertelaere', 'hugo', true, 'M'),
  ('MPSI', 'DIDIER', 'Gaetan', 'didier', 'gaetan', true, 'M'),
  ('MPSI', 'DUMAS', 'Laurent', 'dumas', 'laurent', true, 'M'),
  ('MPSI', 'FERNANDEZ', 'Ethan', 'fernandez', 'ethan', true, 'M'),
  ('MPSI', 'FLEISCHER', 'Daniel', 'fleischer', 'daniel', false, 'M'),
  ('MPSI', 'GAIGNEROT', 'Mathieu', 'gaignerot', 'mathieu', false, 'M'),
  ('MPSI', 'GONNET ROURE', 'Stella', 'gonnetroure', 'stella', true, 'F'),
  ('MPSI', 'JOVICIC', 'SACHA', 'jovicic', 'sacha', false, 'M'),
  ('MPSI', 'KELLER', 'Marie', 'keller', 'marie', true, 'F'),
  ('MPSI', 'LAFOSSE', 'Pauline', 'lafosse', 'pauline', true, 'F'),
  ('MPSI', 'LAURENT', 'Eva', 'laurent', 'eva', true, 'F'),
  ('MPSI', 'LE GUINER', 'Honore', 'leguiner', 'honore', true, 'M'),
  ('MPSI', 'LEFORESTIER', 'Ylan', 'leforestier', 'ylan', false, 'M'),
  ('MPSI', 'LESCOUARCH', 'Adélaïde', 'lescouarch', 'adelaide', true, 'F'),
  ('MPSI', 'LOTTE', 'Lancelot', 'lotte', 'lancelot', true, 'M'),
  ('MPSI', 'MAMOU', 'Imene', 'mamou', 'imene', false, 'F'),
  ('MPSI', 'PASCAL', 'Aurelien', 'pascal', 'aurelien', false, 'M'),
  ('MPSI', 'PERSON', 'Pierre', 'person', 'pierre', true, 'M'),
  ('MPSI', 'PODDA', 'ANDREAS', 'podda', 'andreas', true, 'M'),
  ('MPSI', 'RAGOGNETTI', 'Rudy', 'ragognetti', 'rudy', false, 'M'),
  ('MPSI', 'RAMOS', 'Juan', 'ramos', 'juan', false, 'M'),
  ('MPSI', 'ROQUEPLAN', 'Louis', 'roqueplan', 'louis', false, 'M'),
  ('MPSI', 'SARKOCHIAN', 'Azad', 'sarkochian', 'azad', true, 'M'),
  ('MPSI', 'TALIBART', 'Corentin', 'talibart', 'corentin', true, 'M'),
  ('MPSI', 'TEBOULBI', 'Yanis', 'teboulbi', 'yanis', false, 'M'),
  ('MPSI', 'THOMAS--MOYON', 'Robin', 'thomasmoyon', 'robin', true, 'M'),
  ('MPSI', 'VIENOT', 'Marie', 'vienot', 'marie', true, 'F'),
  ('MPSI', 'WEBER', 'Arthur', 'weber', 'arthur', true, 'M'),
  ('PCSI', 'ALQUIER', 'AURELIEN', 'alquier', 'aurelien', false, 'M'),
  ('PCSI', 'BATTU', 'Maëlly', 'battu', 'maelly', true, 'F'),
  ('PCSI', 'BELLAGAMBA', 'Clément', 'bellagamba', 'clement', true, 'M'),
  ('PCSI', 'BELLET-ODENT', 'Clement', 'belletodent', 'clement', true, 'M'),
  ('PCSI', 'BESCHMOUT', 'Emmy', 'beschmout', 'emmy', true, 'F'),
  ('PCSI', 'BONNET COGNARD', 'Hugo', 'bonnetcognard', 'hugo', true, 'M'),
  ('PCSI', 'BOUCHARD DE GEOFFROY DU ROURET', 'Cesar', 'boucharddegeoffroydurouret', 'cesar', true, 'M'),
  ('PCSI', 'BURO', 'Thibault', 'buro', 'thibault', true, 'M'),
  ('PCSI', 'CAMAU-FRANÇOIS', 'Juliette', 'camaufrancois', 'juliette', true, 'F'),
  ('PCSI', 'CARROZZO', 'Ester', 'carrozzo', 'ester', true, 'F'),
  ('PCSI', 'CASAMIA', 'Tony', 'casamia', 'tony', true, 'M'),
  ('PCSI', 'CHALIER', 'Luca', 'chalier', 'luca', false, 'M'),
  ('PCSI', 'CHARRY', 'Louise', 'charry', 'louise', true, 'F'),
  ('PCSI', 'CHARRY', 'Mahault', 'charry', 'mahault', true, 'F'),
  ('PCSI', 'DESVERNAY', 'Gabriel', 'desvernay', 'gabriel', true, 'M'),
  ('PCSI', 'DRIUSSI', 'Tristan', 'driussi', 'tristan', true, 'M'),
  ('PCSI', 'DUHAMEL--GRAY', 'Pauline', 'duhamelgray', 'pauline', true, 'F'),
  ('PCSI', 'FRANCOIS', 'Ange', 'francois', 'ange', true, 'M'),
  ('PCSI', 'GRANDFILS', 'Joseph', 'grandfils', 'joseph', true, 'M'),
  ('PCSI', 'HAYE', 'Ayrton', 'haye', 'ayrton', true, 'M'),
  ('PCSI', 'HENRY', 'Arthur', 'henry', 'arthur', false, 'M'),
  ('PCSI', 'JOHANNES', 'Henri', 'johannes', 'henri', true, 'M'),
  ('PCSI', 'LANGLET', 'Matheo', 'langlet', 'matheo', true, 'M'),
  ('PCSI', 'NGUYEN', 'Chi-toan', 'nguyen', 'chitoan', true, 'M'),
  ('PCSI', 'OURIAGHLI', 'Elias', 'ouriaghli', 'elias', false, 'M'),
  ('PCSI', 'PAOLI-GIOVANNETTI', 'Margaux', 'paoligiovannetti', 'margaux', true, 'F'),
  ('PCSI', 'POLVERINI', 'Rémi', 'polverini', 'remi', true, 'M'),
  ('PCSI', 'RAHIMIRAD', 'Arman', 'rahimirad', 'arman', true, 'M'),
  ('PCSI', 'REYNAUD', 'Téa', 'reynaud', 'tea', true, 'F'),
  ('PCSI', 'RICORD', 'Cesar', 'ricord', 'cesar', true, 'M'),
  ('PCSI', 'RISTORCELLI', 'Sacha', 'ristorcelli', 'sacha', true, 'M'),
  ('PCSI', 'ROTI', 'Johan', 'roti', 'johan', false, 'M'),
  ('PCSI', 'SCLAVO', 'Zoé', 'sclavo', 'zoe', true, 'F'),
  ('PCSI', 'SENATORE', 'Antonio', 'senatore', 'antonio', false, 'M'),
  ('PCSI', 'SIRIEIX', 'Louis', 'sirieix', 'louis', true, 'M'),
  ('PCSI', 'TARAMASCO', 'Lino', 'taramasco', 'lino', false, 'M'),
  ('PCSI', 'THIRIEZ', 'Eliott', 'thiriez', 'eliott', false, 'M'),
  ('PCSI', 'VILLERMY--CONTRERAS', 'Bastien', 'villermycontreras', 'bastien', true, 'M'),
  ('PCSI', 'YETERIAN', 'Apollinaire', 'yeterian', 'apollinaire', false, 'M'),
  ('PCSI', 'ZILLIOX--FLAMBART', 'Roxane', 'zillioxflambart', 'roxane', true, 'F'),
  ('PSI', 'ARMENGOL', 'Emma', 'armengol', 'emma', true, 'F'),
  ('PSI', 'BARBAGELATA', 'Julie', 'barbagelata', 'julie', true, 'F'),
  ('PSI', 'BARDOUILLET', 'Nathan', 'bardouillet', 'nathan', true, 'M'),
  ('PSI', 'BATALLER', 'Noah', 'bataller', 'noah', true, 'M'),
  ('PSI', 'BLUA', 'Sybille', 'blua', 'sybille', false, 'F'),
  ('PSI', 'BONET', 'Mathias', 'bonet', 'mathias', false, 'M'),
  ('PSI', 'BRAHIN', 'Lucien', 'brahin', 'lucien', false, 'M'),
  ('PSI', 'CAMPEGGIO', 'Angelina', 'campeggio', 'angelina', true, 'F'),
  ('PSI', 'CARELS--PREVOTEAU', 'Manon', 'carelsprevoteau', 'manon', true, 'F'),
  ('PSI', 'CASSAGNES', 'Basile', 'cassagnes', 'basile', true, 'M'),
  ('PSI', 'CHIRON', 'Lucas', 'chiron', 'lucas', false, 'M'),
  ('PSI', 'COMBEAU', 'Alexandre', 'combeau', 'alexandre', false, 'M'),
  ('PSI', 'CUTIER', 'Clement', 'cutier', 'clement', true, 'M'),
  ('PSI', 'DENESLE', 'Ethan', 'denesle', 'ethan', true, 'M'),
  ('PSI', 'DIAIS', 'Clara', 'diais', 'clara', false, 'F'),
  ('PSI', 'FERNANDEZ', 'Jean', 'fernandez', 'jean', false, 'M'),
  ('PSI', 'GOUASMI', 'Yanis', 'gouasmi', 'yanis', true, 'M'),
  ('PSI', 'GUEGAN', 'Annaëlle', 'guegan', 'annaelle', false, 'F'),
  ('PSI', 'HAZAEL-MASSIEUX', 'Mathias', 'hazaelmassieux', 'mathias', true, 'M'),
  ('PSI', 'HEBANT', 'Axel', 'hebant', 'axel', false, 'M'),
  ('PSI', 'HENNEQUIN', 'Lou', 'hennequin', 'lou', true, 'F'),
  ('PSI', 'HOUDE', 'Léana', 'houde', 'leana', true, 'F'),
  ('PSI', 'IRIGOYEN', 'Thomas', 'irigoyen', 'thomas', true, 'M'),
  ('PSI', 'LOPEZ--BRACCO', 'Marie', 'lopezbracco', 'marie', true, 'F'),
  ('PSI', 'MIRAS', 'Renri', 'miras', 'renri', true, 'M'),
  ('PSI', 'MORYOUSEF', 'Levana', 'moryousef', 'levana', true, 'F'),
  ('PSI', 'PERISSERE', 'Gaspard', 'perissere', 'gaspard', true, 'M'),
  ('PSI', 'POULARD', 'Eloane', 'poulard', 'eloane', false, 'F'),
  ('PSI', 'ROBICHON', 'Damien', 'robichon', 'damien', true, 'M'),
  ('PSI', 'TRUONG', 'Cong danh', 'truong', 'congdanh', false, 'M'),
  ('PSI', 'VIDEAU', 'Bruno', 'videau', 'bruno', false, 'M'),
  ('STS1', 'ABDOU HOUMADI', 'Halid', 'abdouhoumadi', 'halid', false, 'M'),
  ('STS1', 'BECCARIA LE BARBIER', 'Jules', 'beccarialebarbier', 'jules', false, 'M'),
  ('STS1', 'BEKHOUCHE', 'Nour-jamila', 'bekhouche', 'nourjamila', false, 'F'),
  ('STS1', 'BELTRANDO--DORNIC', 'Lucie', 'beltrandodornic', 'lucie', false, 'F'),
  ('STS1', 'BENHEBBAL', 'Ryan', 'benhebbal', 'ryan', false, 'M'),
  ('STS1', 'BERGER', 'Alexandre', 'berger', 'alexandre', false, 'M'),
  ('STS1', 'BRAY', 'Noah', 'bray', 'noah', false, 'M'),
  ('STS1', 'CABASSO', 'Mati', 'cabasso', 'mati', false, 'M'),
  ('STS1', 'DAMINE', 'Wassil', 'damine', 'wassil', false, 'M'),
  ('STS1', 'DHENIN', 'Mattéo', 'dhenin', 'matteo', false, 'M'),
  ('STS1', 'DUCROCQ', 'Mathis', 'ducrocq', 'mathis', false, 'M'),
  ('STS1', 'HENRI', 'Victor', 'henri', 'victor', false, 'M'),
  ('STS1', 'HONORÉ', 'Jordane', 'honore', 'jordane', false, 'M'),
  ('STS1', 'INCERTI', 'Hugo', 'incerti', 'hugo', false, 'M'),
  ('STS1', 'MALYNOVSKYY', 'George', 'malynovskyy', 'george', false, 'M'),
  ('STS1', 'MARINOPOULOS', 'Margaux', 'marinopoulos', 'margaux', false, 'F'),
  ('STS1', 'MOLINES', 'Charles', 'molines', 'charles', false, 'M'),
  ('STS1', 'MOTA', 'Eva', 'mota', 'eva', false, 'F'),
  ('STS1', 'NAQUET', 'Sacha', 'naquet', 'sacha', false, 'M'),
  ('STS1', 'PAROUNAGHIAN', 'RAPHAEL', 'parounaghian', 'raphael', false, 'M'),
  ('STS1', 'ROUSANOV', 'Jean-Gabriel', 'rousanov', 'jeangabriel', false, 'M'),
  ('STS1', 'SAOUTER', 'Jade', 'saouter', 'jade', false, 'F'),
  ('STS1', 'SICRE', 'Pauline', 'sicre', 'pauline', false, 'F'),
  ('STS1', 'THOMAS', 'Fanny', 'thomas', 'fanny', false, 'F'),
  ('STS1', 'VERRUA', 'Lilou', 'verrua', 'lilou', false, 'F'),
  ('STS2', 'ALLEMAND', 'Jeanne', 'allemand', 'jeanne', false, 'F'),
  ('STS2', 'BEN HAMOU', 'Hugo', 'benhamou', 'hugo', false, 'M'),
  ('STS2', 'BILLOTTEE', 'Axel', 'billottee', 'axel', false, 'M'),
  ('STS2', 'BRAU--LE DREAU', 'Gabrielle', 'brauledreau', 'gabrielle', false, 'F'),
  ('STS2', 'CASTRO', 'Lola', 'castro', 'lola', false, 'F'),
  ('STS2', 'CERVARA', 'Louis', 'cervara', 'louis', false, 'M'),
  ('STS2', 'DELBECQUE--MULET', 'Lou', 'delbecquemulet', 'lou', false, 'F'),
  ('STS2', 'DUFOURNET', 'Mathis', 'dufournet', 'mathis', false, 'M'),
  ('STS2', 'DUMÉNIL', 'Mathis', 'dumenil', 'mathis', false, 'M'),
  ('STS2', 'FRANCESCHI', 'Julia', 'franceschi', 'julia', false, 'F'),
  ('STS2', 'GICQUEL', 'Lola', 'gicquel', 'lola', false, 'F'),
  ('STS2', 'GUERBETTE', 'Estelle', 'guerbette', 'estelle', false, 'F'),
  ('STS2', 'HOROBEC', 'Arléna', 'horobec', 'arlena', false, 'F'),
  ('STS2', 'KOBY', 'Emile', 'koby', 'emile', false, 'M'),
  ('STS2', 'LAURIN', 'Lola', 'laurin', 'lola', false, 'F'),
  ('STS2', 'LLAMBIAS', 'Enzo', 'llambias', 'enzo', false, 'M'),
  ('STS2', 'MATHIEU', 'Corenthin', 'mathieu', 'corenthin', false, 'M'),
  ('STS2', 'MILLET', 'Victor', 'millet', 'victor', false, 'M'),
  ('STS2', 'OSMANI--BAUTIER', 'YANIS', 'osmanibautier', 'yanis', false, 'M'),
  ('STS2', 'PATINGRE', 'Samuel', 'patingre', 'samuel', false, 'M'),
  ('STS2', 'REBAUDO', 'Flavio', 'rebaudo', 'flavio', false, 'M'),
  ('STS2', 'RENAUX-BELLIARDO', 'TOM', 'renauxbelliardo', 'tom', false, 'M'),
  ('STS2', 'ROUX', 'Lena', 'roux', 'lena', false, 'F'),
  ('STS2', 'SCHOTT', 'Sven', 'schott', 'sven', false, 'M'),
  ('STS2', 'SEPTON', 'Hugo', 'septon', 'hugo', false, 'M'),
  ('STS2', 'TIBERGHIEN', 'THOMAS', 'tiberghien', 'thomas', false, 'M'),
  ('STS2', 'TUCK', 'Raffaele', 'tuck', 'raffaele', false, 'M')
on conflict (norm_first_name, norm_last_name) do update set
  class_track = excluded.class_track,
  adhesion_status = excluded.adhesion_status,
  gender = excluded.gender;

-- Trigger function: auto-approve & sync adhesion_status + class_track on profiles insert/update
create or replace function public.sync_profile_with_student_roster()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
declare
  nf text := public.normalize_student_name(new.first_name);
  nl text := public.normalize_student_name(new.last_name);
  matched record;
begin
  if nf <> '' and nl <> '' then
    select r.class_track, r.adhesion_status
      into matched
      from private.student_roster r
     where (r.norm_first_name = nf and r.norm_last_name = nl)
        or (r.norm_first_name = nl and r.norm_last_name = nf)
     limit 1;

    if found then
      if new.status is null or new.status = 'pending' then
        new.status := 'approved';
      end if;
      new.adhesion_status := matched.adhesion_status
        or private.is_protected_adherent(nf, nl)
        or private.is_protected_adherent(nl, nf)
        or public.has_role(new.id, 'admin');
      if new.class_track is null or btrim(new.class_track) = '' then
        new.class_track := matched.class_track;
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_profile_student_roster on public.profiles;
create trigger trg_sync_profile_student_roster
  before insert or update of first_name, last_name, class_track on public.profiles
  for each row execute function public.sync_profile_with_student_roster();

-- Security-definer RPC so authenticated users can claim roster auto-approval after onboarding
create or replace function public.claim_student_roster_status(
  _first_name text default null,
  _last_name text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
declare
  uid uuid := auth.uid();
  nf text;
  nl text;
  matched record;
  is_bde_admin boolean := false;
begin
  if uid is null then
    return jsonb_build_object('matched', false);
  end if;

  select
    public.normalize_student_name(coalesce(_first_name, p.first_name)),
    public.normalize_student_name(coalesce(_last_name, p.last_name))
  into nf, nl
  from public.profiles p
  where p.id = uid;

  if nf is null or nf = '' or nl is null or nl = '' then
    return jsonb_build_object('matched', false);
  end if;

  select r.class_track, r.adhesion_status
    into matched
    from private.student_roster r
   where (r.norm_first_name = nf and r.norm_last_name = nl)
      or (r.norm_first_name = nl and r.norm_last_name = nf)
   limit 1;

  if not found then
    return jsonb_build_object('matched', false);
  end if;

  -- Check if user is one of the 8 BDE Bureau members:
  -- 1. Juan Ignacio Ramos (MPSI)
  -- 2. Lily-Rose Agaësse (MPSI)
  -- 3. Clémence Betron (ECG1)
  -- 4. Ambre Riccini Clerc (ECG1)
  -- 5. Martin Besse (BL1)
  -- 6. Ilana Interligator / Ilana Idoménée (BL1)
  -- 7. George Malynovskyy (STS1 / STS-1-MCO)
  -- 8. Sacha Naquet (STS1 / STS-1-MCO)
  if (
    (nf in ('juan', 'juanignacio', 'ignacio') and nl = 'ramos') or (nl in ('juan', 'juanignacio', 'ignacio') and nf = 'ramos') or
    (nf in ('lily', 'lilyrose') and nl like 'agaesse%') or (nl in ('lily', 'lilyrose') and nf like 'agaesse%') or
    (nf in ('clem', 'clemence') and nl = 'betron') or (nl in ('clem', 'clemence') and nf = 'betron') or
    (nf = 'ambre' and (nl like 'riccini%' or nl = 'clerc')) or ((nf like 'riccini%' or nf = 'clerc') and nl = 'ambre') or
    (nf = 'martin' and nl = 'besse') or (nl = 'martin' and nf = 'besse') or
    (nf = 'ilana' and nl in ('interligator', 'idomenee')) or (nl = 'ilana' and nf in ('interligator', 'idomenee')) or
    (nf = 'george' and nl = 'malynovskyy') or (nl = 'george' and nf = 'malynovskyy') or
    (nf = 'sacha' and nl = 'naquet') or (nl = 'sacha' and nf = 'naquet')
  ) then
    is_bde_admin := true;
  end if;

  update public.profiles
     set status = 'approved',
         adhesion_status = matched.adhesion_status,
         class_track = coalesce(nullif(btrim(class_track), ''), matched.class_track),
         updated_at = now()
   where id = uid;

  if is_bde_admin then
    insert into public.user_roles (user_id, role)
    values (uid, 'admin')
    on conflict (user_id, role) do nothing;
  end if;

  return jsonb_build_object(
    'matched', true,
    'class_track', matched.class_track,
    'adhesion_status', matched.adhesion_status,
    'is_admin', is_bde_admin
  );
end;
$$;

grant execute on function public.claim_student_roster_status(text, text) to authenticated;

-- Backfill existing profiles against private.student_roster
update public.profiles p
   set status = case when p.status = 'rejected' then p.status else 'approved' end,
       adhesion_status = r.adhesion_status,
       class_track = coalesce(nullif(btrim(p.class_track), ''), r.class_track),
       updated_at = now()
  from private.student_roster r
 where (public.normalize_student_name(p.first_name) = r.norm_first_name and public.normalize_student_name(p.last_name) = r.norm_last_name)
    or (public.normalize_student_name(p.first_name) = r.norm_last_name and public.normalize_student_name(p.last_name) = r.norm_first_name);

-- =============================================================================
-- Public Volunteering Forms (No Login Required for form_submissions)
-- Votes (poll_votes) still strictly require login + approved status.
-- =============================================================================
alter table public.form_submissions alter column user_id drop not null;
grant insert on public.form_submissions to anon, authenticated;

drop policy if exists "submit form" on public.form_submissions;
drop policy if exists "Users can submit forms" on public.form_submissions;
drop policy if exists "Public and users can submit forms" on public.form_submissions;

create policy "Public and users can submit forms" on public.form_submissions
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
