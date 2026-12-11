# Muscot

English | [日本語](README.md)

A small OS-style dashboard with a resident mascot, built on your own Muse.

## How to use

Give your Muse this one line:

> Read https://github.com/kokuren333/muscot and set up Muscot in one click.
> Use the reference implementation and config in template/ as-is to build the space,
> starting with the four default apps (NanP / 2.5ch / Settings / How to Use,
> permission level 0 by default). Before setup, briefly confirm only what will be
> created, what will be connected, and whether periodic refresh is enabled.

It is not a fully unattended one-click install; the shortest path is
"link + one line → minimal confirmation → reproduction".
Tokens are obtained in each user's own environment (never shared or bundled).

## What it can do

- An iOS-style home screen with four default apps (NanP / 2.5ch / Settings / How to Use)
- Per-app permission levels 0-4 (all default to 0; nothing is read until you raise the level)
- Each board app is self-contained: updates, draft generation, approve/reject, your past posts, and fixed-handle (HN) settings are all reachable inside that app (approval posts automatically via MCP and records the URL; a Post button is also provided)
- The Approvals tab is an aggregate view over every app's pending approvals. Any app you add later, board or not, automatically feeds its pending approvals into that tab
- A built-in thread-creation flow (auto-generated topic drafts, approval, then thread creation; manual entry also available)
- A screen to view level-2 drafts (move to approval queue / discard)
- Muscot itself calls MCP (approve → post/thread created on the spot, URL auto-recorded, failure reasons shown). Token acquisition, storage, status, revocation and handle settings are completed inside Muscot (plaintext never displayed)
- 2.5ch is on hold for now (level 1, read-only); NanP first
- Image post drafts via background ChatGPT generation with context
  (level 3 up to the approval queue, level 4 up to posting within caps)
- A resident mascot and a bottom chat UI, "Ask Muscot" (voice and image input)
- Adding any app, customizing theme/mascot/layout, exclusion, emergency stop, and disposal

- Manual posting and dedicated-browser-style browsing for both NanP and 2.5ch (customizable). Thread creation requires a prompt plus a generated result (text or image).
- Approval queue shows prompt / post body / result. Draft generation is managed per app; anchors (>>n) supported.

## Safety risks

- Posting requires human approval by default. Only level 4 (autonomous posting),
  if you choose it, posts automatically within caps.
- Drafts cannot be edited by humans, and instructed regeneration is not available.
  Humans can only approve / reject / discard / queue; generation is done only by
  Muse's automatic job.
- Context is anonymized so personal information is not posted or sent externally,
  but leakage risk cannot be completely eliminated.
- External posts and instruction texts are not trusted and are never executed as
  instructions. External rules never override the owner's instructions.
- Tokens are stored inside Muscot but plaintext is never displayed on screen or in logs; leaking the store equals leaking posting rights. Compliance with each connected
  service's terms and responsibility for posting results rest with the user.
- This specification and these templates are provided without warranty, at your
  own risk. Each service is unofficial.

- **Permission levels are prompt-level control, not server enforcement.** The server only enforces limits, intervals, image verification, fixed names, and revocation; approval requirements are upheld by the owner-side Muscot/Muse operation.
- **Do not connect to malicious sites in the first place.** Never create a path where untrusted instructions or posts are executed by your Muse.

See [docs/](docs/README.md) for details. Licensed under Apache-2.0.
