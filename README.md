# Apprends-Moi

Ce projet est une application [Next.js](https://nextjs.org) déployée localement à l'aide de Docker.

## 🚀 Démarrer avec Docker (Recommandé)

Afin d'uniformiser l'environnement de développement et simplifier le lancement (Base de données locale PostgreSQL, Application Next.js, Serveur de Socket), l'application s'exécute dans des conteneurs via Docker.

### 1. Installation de Docker

Vous avez uniquement besoin d'installer **Docker Desktop** :

- **Sur macOS** : Téléchargez et installez Docker Desktop depuis [https://docs.docker.com/desktop/install/mac-install/](https://docs.docker.com/desktop/install/mac-install/) (choisissez Mac avec puce Apple ou puce Intel selon votre machine).
- **Sur Windows** : Téléchargez et installez Docker Desktop depuis [https://docs.docker.com/desktop/install/windows-install/](https://docs.docker.com/desktop/install/windows-install/). Gardez les paramètres par défaut (WSL 2 est recommandé).

### 2. Démarrer l'application via Docker Compose

Ouvrez un terminal (ou PowerShell/CMD sous Windows) à la racine du projet et exécutez les commandes suivantes :

**Pour construire les images** (à faire la première fois ou lors d'un ajout de dépendance) :
```bash
docker-compose build
```

**Pour lancer les services** (base de données, frontend, serveur socket) :
```bash
docker-compose up
```
*(Vous pouvez utiliser `docker-compose up -d` pour lancer en arrière-plan sans bloquer votre terminal)*

### 3. Accéder au projet localement

Une fois les conteneurs démarrés, voici les accès utiles :

- 🌐 **Site Principal (Next.js)** : [http://localhost:3000](http://localhost:3000)
- 🔌 **Serveur Websocket** : `http://localhost:4000`
- 🗄️ **Base de données (PostgreSQL)** : Expose le port `5433` sur l'hôte (Identifiant : `postgres` | Mot de passe : `postgres` | Base : `db_apprendsmoi`)

### Commandes Docker utiles

- **Arrêter facilement le projet** (sans supprimer) : `docker-compose stop`
- **Arrêter et supprimer** tout le réseau et les conteneurs : `docker-compose down`

---

## 🛠️ Démarrer sans Docker (Alternative classique)

Si vous préférez ne pas utiliser Docker, vous devrez lancer chaque service manuellement (après vous être assuré d'avoir une base de données PostgreSQL fonctionnelle tournant sur le port `5433`).

### 1. Installer les dépendances
```bash
npm install
```

### 2. Lancer le frontend (Next.js)
```bash
npm run dev
```
*(Le site sera accessible sur `http://localhost:3000`)*

### 3. Lancer le serveur Socket
Dans un nouveau terminal, lancez :
```bash
node src/server/socketServer.js
```
*(Le serveur de messagerie sera actif sur `http://localhost:4000`)*
