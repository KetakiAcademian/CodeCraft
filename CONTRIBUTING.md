# Contributing to CodeCraft

Thank you for your interest in contributing to **CodeCraft**! We welcome contributions from developers of all skill levels.

Please take a moment to review this document before submitting your pull request or opening an issue.

---

## 📜 Code of Conduct

This project adheres to the Contributor Covenant [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

---

## 🛠️ How Can I Contribute?

### 1. Reporting Bugs
- Search existing issues to verify the bug hasn't already been reported.
- Open a new issue using the **Bug Report** template.
- Provide clear steps to reproduce, expected behavior, and environment details (Node version, browser, OS).

### 2. Suggesting Features
- Open an issue using the **Feature Request** template.
- Explain why this feature would be useful and how it aligns with CodeCraft's goals.

### 3. Submitting Pull Requests (PRs)
1. **Fork the Repository**: Create your own fork of the repository.
2. **Clone your Fork**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/CodeCraft.git
   cd CodeCraft
   ```
3. **Create a Feature Branch**:
   ```bash
   git checkout -b feat/your-feature-name
   # or for bug fixes:
   git checkout -b fix/issue-description
   ```
4. **Make Your Changes**: Ensure code follows existing formatting guidelines and design patterns.
5. **Run Verification Commands**:
   ```bash
   # Backend automated tests
   cd server2
   npm run test

   # Frontend production build verification
   cd ../frontend
   npx vite build
   ```
6. **Commit Your Changes**: Follow [Conventional Commits](#-git-commit-convention).
7. **Push to Your Fork**:
   ```bash
   git push origin feat/your-feature-name
   ```
8. **Open a Pull Request**: Target the `main` branch of the original repository and complete the PR template description.

---

## 📝 Git Commit Convention

We follow the **Conventional Commits** specification:

- `feat:` A new feature for the user
- `fix:` A bug fix
- `docs:` Documentation changes only
- `style:` Formatting, missing semi-colons, UI tweaks (no code logic change)
- `refactor:` Code refactoring (neither fixes a bug nor adds a feature)
- `test:` Adding or updating tests
- `chore:` Maintenance tasks, dependency updates

**Example:**
```bash
git commit -m "feat(editor): add autosave draft functionality to Monaco component"
git commit -m "fix(auth): update JWT verification middleware error handling"
```

---

## 🎨 Code Style & Guidelines

- **Frontend**: Standard React 18 functional components with hooks, Tailwind CSS design system tokens, clean custom hooks.
- **Backend**: Express Controllers with standard HTTP response structures (`{ success: true, data: ... }`), async middleware, clean Mongoose models.

---

Thank you for building CodeCraft together! 🚀
