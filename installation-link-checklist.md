# Judges' Installation Link — Phone Checklist

Devpost requires an **installation link** so Codegeist judges can install
ActionSync on their own site and test it. The link is generated in the
**Atlassian Developer Console → Distribution** page for the app. No Forge
CLI and no API token are needed for this step — it is console-only.

App: **ActionSync** — app ID `ari:cloud:ecosystem::app/29523de1-8d51-45f9-943b-6e51f25ee354`
Console account: the Atlassian account that owns the app
(**cb619183@gmail.com**).

Do this on the phone browser, one step at a time. Screenshot each screen if
anything looks different from the steps below and send it before tapping
anything irreversible.

## Steps

1. [ ] Open **developer.atlassian.com/console** and sign in with the
       Atlassian account that owns ActionSync (cb619183@gmail.com).
2. [ ] On **My apps**, tap **ActionSync** to open the app.
3. [ ] In the left-hand menu, tap **Distribution**.
4. [ ] On the Distribution page, find the **Sharing** / distribution
       controls. If the app is set to private/not shared, set the
       distribution option so the app **can be installed via link**
       (Atlassian labels this as sharing the app / enabling distribution —
       the exact wording may be "Sharing" with an option to share the app
       outside your site). Save/confirm if it asks.
5. [ ] Still on Distribution, find the **installation link** for the app.
       - If separate links are shown per product, copy **both** the
         Confluence and the Jira link — judges need a site with **both**
         products, and the submission's testing instructions say so.
       - If one link is shown, that single link is the one to use.
6. [ ] Copy the link(s) somewhere safe (notes app) — do not edit or shorten
       them.
7. [ ] **Test the link before submitting:** open it in a private/incognito
       tab. It should land on an Atlassian install/consent page naming
       **ActionSync** (not an error page). Close the tab without completing
       an install on a random site — landing correctly is enough proof.
8. [ ] Paste the link into the Devpost submission's installation-link field
       (see `submission-draft.md`). If there are two product links, paste
       both, labelled "Confluence:" and "Jira:".
9. [ ] Double-check the pasted link in the Devpost preview matches the
       copied link character-for-character.

## Notes / gotchas

- The link only works while distribution sharing stays enabled — do not
  turn sharing off after submitting, judges install throughout the judging
  period (5 Jan – 3 Feb 2027).
- The link installs the **production** deployment of the app (the version
  already deployed and panel-tested on 2 Dec 2026). No redeploy is needed
  to generate it.
- If the console asks for a Marketplace-style listing, privacy policy or
  support details before enabling sharing, **stop and report back** — that
  is the optional Marketplace stretch goal, not the normal Forge
  distribution link, and it should not block this step.
- Never paste Atlassian API tokens into the console or into chat; this step
  needs only the normal console sign-in.
