# Security Policy

## Architecture & Privacy Model

Visual Diff Detector processes all uploaded images locally in the user's browser using OpenCV.js compiled to WebAssembly. No user images are uploaded to or stored on any backend server.

## Supported Versions

Only the latest state of the `main` branch is actively supported with security updates.

| Version | Supported |
| :--- | :---: |
| `main` (latest) | ✅ |
| Older commits | ❌ |

## Reporting a Vulnerability

If you discover a security vulnerability (for example, in dependency usage, CSP/script loading, or XSS vectors):

1. **Please do not open a public GitHub issue.**
2. Report the issue privately using **GitHub Private Vulnerability Reporting** under the **Security** tab of `victorbalaban/visual-diff-detector` (**Security → Advisories → Report a vulnerability**).
3. Include:
   - A clear description of the vulnerability and potential impact
   - Minimal steps to reproduce or a proof-of-concept
   - Any suggested remediation, if known

You can expect an acknowledgment within 72 hours and a coordinated fix/disclosure plan once the report is verified.
