# Zero-Cost Policy

Last reviewed: 2026-12-01

- The OpenAI API is blocked in application code, even when API credentials are present. Local rules remain the default content provider.
- OpenAI text and image calls must not be introduced without owner review of the account plan, billing state, and enforceable provider-side spend controls.
- Pexels search is an optional free API. Keep queries at or below 120 characters, request no more than 12 results, cache successful fetches for one hour, and use a short timeout. Provider throttling must fail back to local assets.
- Tests must mock external providers and never submit paid or production requests.
- Do not add credits, activate paid tiers, or change payment settings as part of repository changes.

Provider references: [Pexels API documentation](https://www.pexels.com/api/documentation/) and [OpenAI API pricing](https://developers.openai.com/api/docs/pricing).
