<p align="center">
  <img src="public/logo-full.svg" alt="SmartCV AI logo" width="280" />
</p>

<h1 align="center">SmartCV AI</h1>
<p align="center"><strong>A clearer CV. A more confident application.</strong></p>
<p align="center"><a href="#english">English</a> · <a href="#français">Français</a></p>

---

## English

### Why this project exists

SmartCV AI is our implementation of the practical assignment *Évaluation Pratique — Initiation à l'Intelligence Artificielle* for the 2026–2027 academic year at **ISET Djerba (Institut Supérieur des Études Technologiques de Djerba)**. The assignment asks students to explore how generative AI can be used to build a modern web application for a real need: an intelligent CV manager named SmartCV AI. Its brief specifies account, profile, and CV management; two different feature modules selected from CV generation, CV analysis, job-offer tailoring, cover-letter generation, and application tracking; an AI chatbot; an original AI-generated logo for the home page, navigation, and promo video; and a 30–60-second promotional video. Required deliverables include the source code, a PNG logo, the promotional video, and a list of prompts used. The work may be done individually or in pairs over one week; deployment and additional relevant features are listed as bonuses. Developed by **Ahmed Chine and Hamza Andolsi**.

A strong application is more than a polished document. SmartCV AI brings profile writing, job-specific tailoring, and application follow-up into one guided workspace—while keeping the candidate in control of the final content.

### What it helps candidates do

- Turn raw profile details into structured CV sections that stay editable.
- Review a CV and get targeted suggestions for summaries and experience bullets.
- Compare a CV with a job offer, surface relevant and missing ATS keywords, and prepare a tailored summary.
- Draft a role-specific cover letter in a chosen tone.
- Track applications through a Kanban-style pipeline.
- Ask the SmartCV AI career assistant for guidance, optionally grounded in a verified account's CV.
- Choose from four CV templates, print a clean PDF from the browser, and export or import profile data as JSON.

### Architecture and technology

| Area | Implementation |
| --- | --- |
| Web application | Next.js App Router, React, and TypeScript; Node.js route handlers power server features. |
| Styling and components | Tailwind CSS 4, Base UI primitives, and Lucide icons. |
| Package management | pnpm 12.3.4. |
| Authentication | Better Auth with email/password accounts, sessions, required email verification, and password reset. Nodemailer delivers verification and reset messages through SMTP. |
| Database | PostgreSQL through a `pg` connection pool and Drizzle ORM. Better Auth uses `user`, `session`, `account`, and `verification` tables. The `smartcv_profile.data` JSONB column stores each user's CV, applications, letters, and preferences. |
| AI features | Server-side `/api/ai` and `/api/chat` routes call Gemini through `@ai-sdk/google`; the Gemini credential is never needed in browser code. |

The schema definitions live in [`lib/db/schema.ts`](lib/db/schema.ts). This repository does not currently include a migration runner or checked-in SQL migrations: provision a PostgreSQL database with the tables represented by that schema before registering or signing in to an account.

### Responsible AI workflow and deliverables

AI is part of both the product and its development story. Gemini supports user-requested CV analysis, writing assistance, job matching, and chat. AI-assisted coding helped with implementation and iteration; visual and logo assets, plus the video/presentation workflow, were also created or refined with AI tools. The team reviewed and adapted generated material rather than treating it as authoritative. In the app, generated text is a draft: candidates should verify every detail before using it, and the prompts are designed not to invent experience or qualifications. Secrets belong in server-side environment configuration, never in source files or client bundles.

### Run locally

**Prerequisites:** Node.js 22 LTS, pnpm 12.3.4, and a PostgreSQL database with the schema described above.

```bash
git clone https://github.com/chine-ahmed/SmartCV-AI.git
cd SmartCV-AI
pnpm install
cp .env.example .env.local
```

On Windows PowerShell, replace the copy command with `Copy-Item .env.example .env.local`. Fill in the placeholders in `.env.local`; the file is ignored by Git and must remain private. Generate a strong Better Auth secret with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Set `BETTER_AUTH_URL=http://localhost:3000` locally, then start the app:

```bash
pnpm dev
```

Open <http://localhost:3000>. SMTP credentials are required for email verification and password reset; `GEMINI_API_KEY` is required for AI features. See [`.env.example`](.env.example) for the complete server-side variable list.

### Deployment

Deploy the repository to **Vercel** or another Node.js hosting service. Configure the same required environment variables in the host's server-side environment settings, use the production site's HTTPS origin for `BETTER_AUTH_URL`, and provide a PostgreSQL connection URL and working SMTP sender. Keep `BETTER_AUTH_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY`, and SMTP credentials private; do not use `NEXT_PUBLIC_` prefixes for secrets.

For a Node.js server deployment, run `pnpm build` followed by `pnpm start`. Static-only hosting is not suitable for the complete application because authentication, profile persistence, email delivery, and Gemini features need server routes and database access.

### Optional product video

Place the finished video at `public/video/promo.mp4` to use it on `/promo/`. Without that file, the page retains its animated presentation. H.264 video with AAC audio in an MP4 container is recommended.

---

## Français

### Pourquoi ce projet existe

SmartCV AI est notre réalisation du travail pratique *Évaluation Pratique — Initiation à l’Intelligence Artificielle* pour l’année universitaire **2026–2027** à l’**ISET Djerba (Institut Supérieur des Études Technologiques de Djerba)**. Le sujet vise à découvrir comment l’IA générative peut aider à concevoir une application web moderne répondant à un besoin réel : un gestionnaire intelligent de CV nommé SmartCV AI. Le cahier des charges demande la gestion du compte, du profil et du CV ; deux modules différents choisis parmi la génération ou l’analyse de CV, l’adaptation à une offre, la rédaction de lettres de motivation et le suivi des candidatures ; un chatbot IA ; un logo original généré par IA, présent sur l’accueil, la navigation et la vidéo ; ainsi qu’une vidéo publicitaire de 30 à 60 secondes. Les livrables demandés sont le code source, un logo PNG, la vidéo et une liste des prompts utilisés. Le travail peut être réalisé seul ou en binôme sur une semaine ; le déploiement et les fonctionnalités supplémentaires pertinentes sont indiqués comme bonus. Projet développé par **Ahmed Chine et Hamza Andolsi**.

Une candidature solide ne se résume pas à un document bien présenté. SmartCV AI réunit la rédaction du profil, l’adaptation aux offres et le suivi des démarches dans un espace guidé, tout en laissant au candidat le contrôle du contenu final.

### Ce que l’application apporte

- Transformer les informations brutes du profil en rubriques de CV structurées et modifiables.
- Analyser un CV et obtenir des conseils ciblés pour le résumé professionnel et les expériences.
- Comparer un CV à une offre, repérer les mots-clés ATS présents ou manquants et préparer un résumé adapté.
- Rédiger une lettre de motivation personnalisée selon le poste et le ton choisi.
- Organiser les candidatures dans un tableau de suivi de type Kanban.
- Poser des questions à l’assistant carrière SmartCV AI, qui peut s’appuyer sur le CV d’un compte vérifié.
- Choisir parmi quatre modèles, imprimer un PDF soigné depuis le navigateur et exporter ou importer le profil au format JSON.

### Architecture et technologies

| Domaine | Implémentation |
| --- | --- |
| Application web | Next.js App Router, React et TypeScript ; les fonctionnalités serveur utilisent des route handlers Node.js. |
| Styles et composants | Tailwind CSS 4, primitives Base UI et icônes Lucide. |
| Gestion des paquets | pnpm 12.3.4. |
| Authentification | Better Auth avec e-mail/mot de passe, sessions, vérification obligatoire de l’adresse e-mail et réinitialisation du mot de passe. Nodemailer envoie les e-mails via SMTP. |
| Base de données | PostgreSQL via un pool `pg` et Drizzle ORM. Better Auth utilise les tables `user`, `session`, `account` et `verification`. La colonne JSONB `smartcv_profile.data` conserve le CV, les candidatures, les lettres et les préférences de chaque utilisateur. |
| Intelligence artificielle | Les routes serveur `/api/ai` et `/api/chat` appellent Gemini via `@ai-sdk/google` ; la clé Gemini n’est jamais utilisée dans le navigateur. |

Les définitions du schéma se trouvent dans [`lib/db/schema.ts`](lib/db/schema.ts). Le dépôt ne contient actuellement ni outil de migration ni migrations SQL versionnées : avant de créer un compte, il faut provisionner une base PostgreSQL avec les tables décrites par ce schéma.

### Workflows d’IA et livrables responsables

L’IA fait partie du produit et de sa démarche de réalisation. Gemini intervient à la demande de l’utilisateur pour analyser un CV, aider à la rédaction, comparer une candidature à une offre et alimenter le chat. Le développement a aussi bénéficié de l’assistance d’outils d’IA pour le code et les itérations ; des outils d’IA ont contribué à créer ou améliorer certains visuels et éléments du logo, ainsi qu’au workflow de vidéo et de présentation. Les contenus générés ont été relus et adaptés par l’équipe plutôt que considérés comme une source d’autorité. Dans l’application, le texte généré reste un brouillon : le candidat doit en vérifier chaque détail avant de l’utiliser. Les consignes du modèle visent à ne pas inventer d’expérience ni de qualification. Les secrets restent dans la configuration serveur et ne doivent jamais apparaître dans le code source ou le navigateur.

### Lancer le projet en local

**Prérequis :** Node.js 22 LTS, pnpm 12.3.4 et une base PostgreSQL contenant les tables décrites ci-dessus.

```bash
git clone https://github.com/chine-ahmed/SmartCV-AI.git
cd SmartCV-AI
pnpm install
cp .env.example .env.local
```

Sous Windows PowerShell, utilisez `Copy-Item .env.example .env.local` à la place de la commande `cp`. Remplacez les valeurs d’exemple dans `.env.local` ; ce fichier est ignoré par Git et doit rester privé. Pour générer un secret Better Auth robuste :

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

En local, définissez `BETTER_AUTH_URL=http://localhost:3000`, puis lancez l’application :

```bash
pnpm dev
```

Ouvrez <http://localhost:3000>. SMTP est nécessaire pour la vérification des e-mails et la réinitialisation du mot de passe ; `GEMINI_API_KEY` est nécessaire aux fonctions IA. La liste complète des variables serveur se trouve dans [`.env.example`](.env.example).

### Déploiement

Déployez le dépôt sur **Vercel** ou sur un autre hébergeur Node.js. Configurez les mêmes variables requises dans les paramètres d’environnement serveur de l’hébergeur, définissez `BETTER_AUTH_URL` sur l’origine HTTPS du site de production et fournissez une URL PostgreSQL ainsi qu’un expéditeur SMTP opérationnel. Gardez `BETTER_AUTH_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY` et les identifiants SMTP privés ; ne préfixez jamais un secret par `NEXT_PUBLIC_`.

Pour un déploiement sur serveur Node.js, utilisez `pnpm build` puis `pnpm start`. Un hébergement statique seul ne peut pas faire fonctionner l’application complète : l’authentification, la persistance des profils, l’envoi d’e-mails et les fonctions Gemini nécessitent des routes serveur et l’accès à la base de données.

### Vidéo de présentation (facultatif)

Ajoutez la vidéo finale dans `public/video/promo.mp4` pour l’utiliser sur `/promo/`. En son absence, la page conserve sa présentation animée. Le format MP4 avec vidéo H.264 et audio AAC est recommandé.
