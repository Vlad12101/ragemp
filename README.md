# RAGE:MP Professional Authentication System (NodeJS + CEF)

Implementare completă de autentificare pentru RAGE:MP cu:
- **Server-side NodeJS**
- **Client-side CEF UI (HTML/CSS/JS)**
- **MySQL + bcrypt**
- **Flux automat Login/Register la conectare**

## Structură proiect

```txt
packages/
  core/
  database/
  systems/
    auth/

client_packages/
  auth/
    index.js
    auth.html
    style.css
    script.js
```

> Proiectul conține și sisteme suplimentare (`jobs`, `dealership`, `player`) deja integrate, dar accesibile doar după autentificare.

## Funcționalități implementate

### 1) UI profesional CEF (fără /register sau /login)
- La `playerJoin` serverul deschide automat UI CEF.
- Camera cinematică este activată.
- Playerul este înghețat și invincibil până la autentificare.
- HUD + radar + chat sunt ascunse pe client.
- Dacă utilizatorul există în DB => **Login UI**.
- Dacă nu există => **Register UI**.

### 2) Register UI modern
- Glassmorphism + blur + gradient background.
- Username precompletat cu `player.name` (editabil).
- Câmpuri password + confirm password.
- Buton animat cu hover effects.
- Mesaje de eroare/succes stilizate.
- Validări frontend + backend.

### 3) Login UI
- Username precompletat (editabil).
- Password.
- Buton LOGIN animat.
- Feedback vizual de succes/eroare.

### 4) Backend securizat
- Hash bcrypt (`saltRounds: 12`).
- Validare username/parolă pe backend.
- Protecție anti-spam la acțiuni auth.
- Blocare bypass UI prin `authLocked` + freeze server-side.
- După login:
  - UI închis
  - HUD activat
  - player deblocat
  - spawn în lume

## SQL (tabel users)

Folosește `schema.sql`:

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  money INT NOT NULL DEFAULT 1000,
  level INT NOT NULL DEFAULT 1,
  experience INT NOT NULL DEFAULT 0,
  job VARCHAR(32) NOT NULL DEFAULT 'Unemployed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## Instalare pas cu pas

1. **Instalează dependențele**
   ```bash
   npm install
   ```

2. **Configurează `.env`**
   - Copiază `.env.example` -> `.env`
   - Completează datele reale pentru MySQL.

3. **Creează DB + tabele**
   ```bash
   mysql -u root -p < schema.sql
   ```

4. **Configurează serverul RAGE:MP**
   - Verifică `conf.json`

5. **Pornește serverul**
   ```bash
   npm start
   ```

## Pachete npm necesare

```bash
npm install bcrypt dotenv mysql2
npm install -D nodemon eslint
```

## Exemplu .env

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=change_me
DB_NAME=ragemp
```
