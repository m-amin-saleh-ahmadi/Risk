# Security Policy

## Supported repositories
Security reports apply to this repository and its production website or data pipeline.

## Reporting a vulnerability
Please use GitHub's **Report a vulnerability** / private vulnerability reporting feature for this repository when available. Do not publish exploit details, credentials, personal information, or sensitive project data in public issues or discussions.

If private reporting is unavailable, contact the repository owner through the GitHub profile: https://github.com/m-amin-saleh-ahmadi

Include the affected path or component, impact, reproducible steps, and a suggested mitigation where possible. Do not include live tokens or secret values.

## Secret handling
- Never commit API keys, OAuth client secrets, personal access tokens, private keys, passwords, or production credentials.
- Store required credentials as GitHub Actions secrets or environment secrets; prefer short-lived OIDC credentials where a provider supports them.
- Rotate any credential that may have been exposed, then remove it from active use. Deleting a file does not revoke a leaked credential.
- Keep public data feeds separate from private user data and unpublished research.
