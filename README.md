# FastComments for Framer

A Framer code component that adds [FastComments](https://fastcomments.com) live comments or streaming chat to any Framer page.

`FastComments.tsx` is the whole component. It has no dependencies beyond `framer` and `react`, which Framer provides.

## Install from the Framer Marketplace

1. Open [FastComments on the Framer Marketplace](https://www.framer.com/marketplace/components/fastcomments/) and add it to your project.
2. Drop the component on a page, or on a CMS collection page template so every CMS item gets its own thread.
3. Set **Tenant ID** in the properties panel. Find yours at [fastcomments.com/auth/my-account/api-secret](https://fastcomments.com/auth/my-account/api-secret).
4. Add your site's domain at [fastcomments.com/auth/my-account/configure-domains](https://fastcomments.com/auth/my-account/configure-domains), then publish.

The canvas shows a placeholder. The live widget runs in Preview and on the published site, because the canvas is on a framer.com domain that your account's domain list would reject.

Full guide: [docs.fastcomments.com/guide-installation-framer.html](https://docs.fastcomments.com/guide-installation-framer.html)

## Install by hand

1. In Framer: Assets > Code > `+` > New Component, name it `FastComments`.
2. Replace the file contents with `FastComments.tsx`.
3. Follow steps 2 to 4 above.

## Properties

| Property | Default | Notes |
|---|---|---|
| Tenant ID | `demo` | Your FastComments tenant ID |
| Widget | Comments | Comments or Streaming Chat |
| Thread | Per Page | Per Page uses `location.pathname`; Custom ID uses the Thread ID field |
| Thread ID | | Shown when Thread is Custom ID |
| Region | US | EU loads from cdn-eu and stores data in the EU |
| Dark BG | No | Sets `hasDarkBackground` for light text on dark sections |
| Locale | auto | For example `de_de` |

## How it loads

The component adds one `<script>` tag per widget type, from `cdn.fastcomments.com` (or `cdn-eu.fastcomments.com` for the EU region), inside its own container. It does not modify `document.body` or `document.head`. In the editor canvas and static renders (`useIsStaticRenderer()`), it renders a static placeholder and loads nothing.

## License

MIT
