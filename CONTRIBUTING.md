# Contributing to LauncherDB

Thank you for helping keep this comparison table accurate and comprehensive! This guide explains how to contribute.

---

## How to Add a Launcher

1. **Fork** this repository and clone your fork locally.
2. **Edit `launchers.json`** — add a new object to the array with all required fields (see below).
3. **Regenerate and check** the comparison tables, website pages and data exports.
   ```bash
   node scripts/generate.js
   node scripts/check-site.js
   ```
4. **Commit** both `launchers.json` and any generated files.
5. **Open a Pull Request** against the `main` branch.

> [!TIP]
> You can also use the [Add an Android launcher form](https://github.com/diluteoxygen/Android-Launcher-Comparison-Table/issues/new?template=submit-launcher.yml) to submit a listing with sources.

---

## Previewing the site and packaging the dataset

From the repository root, run `python3 -m http.server 8000` to preview the site locally. Run `node scripts/package-data.js` to build a portable dataset.

Snapshot dates through December 2026 use the last catalog commit on each recorded revision day. Later dates record when the snapshot was captured. SHA-256 checksums use the compact JSON produced by `JSON.stringify`.

Launcher profiles include an optional README badge and a link to submit supporting evidence.

## Checking listings

Match the package ID and publisher on the store page. Use `sourceUrl` for the publisher’s repository and `docsUrl` for a guide or FAQ. Record the link check in `linksCheckedAt` (YYYY-MM-DD). Store-based entries include `store`, `publisher` and `packageId`. The optional `category` groups similar use cases for alternatives.

Use `unknown` for unsupported ratings. An absent ad label does not establish that a launcher is ad-free. Use `present` for a store ad disclosure with no frequency measurement. Pricing describes the listed build. An “active” listing is outside the archive and does not guarantee regular updates.

## Required Fields

Every launcher object in `launchers.json` must include **all** of the following fields:

| Field | Type | Allowed Values |
|-------|------|----------------|
| `name` | string | Launcher display name |
| `icon` | string | Filename in `App Icons/` (e.g. `"launcher.png"`) |
| `archived` | boolean | `true` / `false` |
| `price` | enum | `free`, `freemium`, `paid`, `trialware` |
| `ads` | enum | `none`, `present` (frequency unknown), `mild`, `excessive`, `unknown` |
| `updateFrequency` | integer | `1`–`4` stars, `0` if unknown, or `-1` for archived launchers |
| `customisability` | enum | `god_mode`, `advanced`, `intermediate`, `basic`, `less_than_basic`, `unknown` |
| `appDrawerStyle` | enum | `vertical`, `horizontal`, `multi_layout`, `other`, `unknown` |
| `klwp` | enum | `yes`, `no`, `partial`, `unknown`, `not_tested` |
| `widget` | enum | `yes`, `no`, `partial`, `unknown`, `not_tested` |
| `materialYou` | enum | `yes`, `no`, `partial`, `unknown`, `not_tested` |
| `landscape` | enum | `yes`, `no`, `partial`, `unknown`, `not_tested` |
| `foldable` | enum | `yes`, `no`, `partial`, `unknown`, `not_tested` |
| `code` | enum | `open`, `closed`, `partial`, `unknown` |
| `fdroid` | enum | `yes`, `no`, `partial`, `unknown`, `not_tested` |
| `quickswitch` | enum | `yes`, `no`, `partial`, `unknown`, `not_tested` |
| `androidVersion` | string | Minimum Android version (e.g. `"8.0+"`) |
| `privacyUrl` | string | URL to an Exodus Privacy report (or `""`) |
| `downloadUrl` | string | URL to download the launcher (Play Store, F-Droid, etc.) |

### Example Entry

```json
{
  "name": "Example Launcher",
  "icon": "example.png",
  "archived": false,
  "price": "free",
  "ads": "none",
  "updateFrequency": 3,
  "customisability": "advanced",
  "appDrawerStyle": "vertical",
  "klwp": "yes",
  "widget": "yes",
  "materialYou": "partial",
  "landscape": "not_tested",
  "foldable": "not_tested",
  "code": "open",
  "fdroid": "yes",
  "quickswitch": "no",
  "androidVersion": "8.0+",
  "privacyUrl": "https://reports.exodus-privacy.eu.org/en/reports/com.example.launcher/latest/",
  "downloadUrl": "https://play.google.com/store/apps/details?id=com.example.launcher"
}
```

---

## How to Find Correct Values

Use `privacyPolicyUrl` for the publisher’s policy and `privacyUrl` for the matching Exodus Privacy report. Leave the report URL empty if no report is available. Record material differences between the policy and any store disclosure in `privacyNote`, with links in `sources`.

Record source URLs in optional `sources` and the review date (`YYYY-MM-DD`) in
`verifiedAt`. List only fields actually checked in `verifiedFields`. A source review can verify a
documented feature or minimum SDK, but cannot establish device compatibility,
APK safety, or the absence of tracking. Keep unknown and untested values until
there is evidence. The README edit date does not mean every row was retested.

Use dated release history to rate update frequency. A single update date is insufficient to verify a cadence. `updateStatus` may be `null` or `maintenance`.

| Field | Where to Look |
|-------|---------------|
| **price** | Google Play Store or the launcher's website |
| **downloadUrl** | Play Store listing, F-Droid page, or GitHub releases |
| **fdroid** | Search [F-Droid](https://f-droid.org/) for the package name |
| **privacyUrl** | Search [Exodus Privacy](https://reports.exodus-privacy.eu.org/) by package name |
| **code** | Check if the launcher has a public GitHub/GitLab repository |
| **ads** | Install the launcher and observe, or check Exodus tracker report |
| **materialYou** | Check the launcher's feature list or test on Android 12+ |

---

## How to Report Issues

Use the provided **issue templates**:

- [Add an Android launcher](https://github.com/diluteoxygen/Android-Launcher-Comparison-Table/issues/new?template=submit-launcher.yml) for new listings.
- [Review a launcher feature](https://github.com/diluteoxygen/Android-Launcher-Comparison-Table/issues/new?template=feature-evidence.yml) for catalog corrections.

You can also open a blank issue for anything else.

---

## Code of Conduct

Be respectful and constructive. This is a community-maintained resource — treat other contributors with courtesy. Harassment, spam, and bad-faith contributions will not be tolerated.

---

## License

This project is licensed under the **GPL-3.0** license. By contributing, you agree that your contributions will be licensed under the same terms. See the [LICENSE](LICENSE) file for details.

## Reviewing developer evidence

Use the [evidence form](https://github.com/diluteoxygen/Android-Launcher-Comparison-Table/issues/new?template=feature-evidence.yml) for corrections. A maintainer must independently confirm the submitter controls the project using its official repository or publisher page and verify the proposed field against a specific release. Record the review in the pull request. A badge or a self-declared role cannot establish identity.

For each confirmed field add one object to `evidence.json`. Include the launcher slug in `launcher`, the catalog key in `field`, the exact typed catalog `value`, release `version`, public `publisher`, HTTPS URLs for publisher `identity` and feature `evidence`, the maintainer’s public `reviewer` handle and ISO review `date`. Recheck or remove the entry if its value changes. Unconfirmed user corrections can be accepted without a developer label. Run `node scripts/site.js` then `node scripts/check-site.js` before committing.

### Documenting a source review

Use `reviewedAt` for the review date and `fieldSources` to map feature keys to HTTPS evidence. Prefer a release or permanent source link. A review does not imply a device test. For F-Droid, check the exact package ID in the main repository index. Record a different build separately if its package ID differs.

Use `privacyPolicyUrl` for the publisher’s policy, `dataSafetyUrl` and `playDisclosure` for developer declarations on Google Play, and `privacyUrl` for the Exodus report on the same package. Flag conflicting statements in `privacyNote`. An SDK reference alone does not establish data collection or visible ads.

### Release frequency

For the 19 December 2026 review, use at least three distinct stable publication dates from one distribution channel. Each profile lists the dates used. Store publication dates can lag upstream releases. Exclude marked previews and count multiple releases on one day once.

Take the larger of the median gap between consecutive dates and days since the latest release at review time. Up to 30 days earns four stars, up to 90 earns three, up to 180 earns two, and longer earns one. A single “updated on” date leaves the rating unknown. Earlier community ratings may use different criteria.
