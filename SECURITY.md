# Security Policy

## Supported Versions

Only the latest version of **CodeCraft** is currently supported for security updates.

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability within CodeCraft, please follow these steps:

1. **Do NOT open a public issue** on GitHub.
2. Email details of the vulnerability to the project maintainers or submit a private security advisory on GitHub.
3. Include the following details in your report:
   - Description of the issue and potential impact
   - Step-by-step instructions or proof-of-concept script to reproduce the vulnerability
   - Affected routes or components
4. We will acknowledge receipt of your report within 48 hours and provide updates on resolution status.

## Secret Protection Guidelines

- Never commit `.env` files or API secrets into the repository.
- Use `.env.example` templates to demonstrate required environment variables safely.
