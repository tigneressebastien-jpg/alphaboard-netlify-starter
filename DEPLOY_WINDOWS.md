# DEPLOY_WINDOWS

## 1. Lancer en local

Dans PowerShell, ouvre le dossier du projet puis lance :

```powershell
cd C:\Users\Utilisateur\Documents\Codex\2026-04-22-mission-prends-ce-projet-next-js
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run dev
```

Ouvre ensuite :

```txt
http://localhost:3000
```

## 2. Creer `.env.local`

Depuis PowerShell :

```powershell
Copy-Item .env.example .env.local
```

Puis remplace le contenu de `.env.local` par :

```env
OPENAI_API_KEY=ta_cle_openai
OPENAI_MODEL=gpt-5.4
TWELVE_DATA_API_KEY=ta_cle_twelve_data
```

Important :

- ne mets jamais ces cles dans un fichier `NEXT_PUBLIC_*`
- garde `.env.local` hors Git

## 3. Pousser sur GitHub

Si Git est installe, lance :

```powershell
git init
git add .
git commit -m "Prepare AlphaBoard for Netlify"
git branch -M main
git remote add origin TON_URL_GITHUB
git push -u origin main
```

Si Git n'est pas encore installe sur Windows, installe Git for Windows puis relance les commandes ci-dessus.

## 4. Importer dans Netlify

Dans Netlify :

1. Clique sur `Add new project`
2. Clique sur `Import an existing project`
3. Choisis `GitHub`
4. Selectionne le repo AlphaBoard
5. Verifie ces valeurs :

```txt
Build command: npm run build
Publish directory: .next
```

6. Lance le deploiement

## 5. Configurer les variables d'environnement

Dans Netlify, ouvre :

`Site configuration` > `Environment variables`

Ajoute exactement :

```txt
OPENAI_API_KEY
OPENAI_MODEL
TWELVE_DATA_API_KEY
```

Valeur conseillee :

```txt
OPENAI_MODEL = gpt-5.4
```

Puis redeploie le site si Netlify ne le fait pas automatiquement.
