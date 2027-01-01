# n8n-nodes-compatify

This is a verified n8n community node for [Compatify](https://compatify.io). It checks whether an accessory works with a specific device before you list it, recommend it or buy it.

It covers chargers, cables, cases, screen protectors, watch bands, earbuds, docks, SSDs, ink, filters, coffee pods, mounts and PC parts.

[Installation](#installation) · [Credentials](#credentials) · [How to use it](#how-to-use-it) · [Resources](#resources)

## Installation

**On n8n Cloud:** open the nodes panel, search for **Compatify** and add it. If it doesn't show up, turn on **Verified Community Nodes** in your Admin Panel and restart your instance.

**On your own n8n:** go to **Settings**, then **Community Nodes**, then **Install**. Enter `n8n-nodes-compatify`.

See n8n's [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) for other ways to install.

## Credentials

1. Get an API key at https://compatify.io/signup
2. In n8n, create a new **Compatify API** credential
3. Paste the key and save

## How to use it

Add the **Compatify** node and fill in two fields:

- **Accessory:** the exact name or model number, such as `HP 67XL ink`
- **Device:** the exact name or model number, such as `HP DeskJet 2755e`

You get back one of three answers:

| Answer | What it means |
| --- | --- |
| `yes` | It works |
| `no` | It doesn't work |
| `unknown` | Compatify hasn't confirmed that pair. Don't treat it as a yes or a no |

You also get the source it was checked against, a confidence score, the date it was last checked and a `note` when there's a limit, such as "for PS4 games only". Turn off **Simplify** to get the full response.

### Use it with an AI agent

Add Compatify as a tool on an **AI Agent** node and let the agent fill in **Accessory** and **Device**. This works well in the system message:

```text
Before you recommend an accessory, check it with Compatify.
Say yes or no first, then any limit in the note, then the source.
If the answer is unknown, say it couldn't be confirmed. Don't guess.
```

### Good to know

- Use exact model names. "iPhone 17 Pro" and "iPhone 17" are different devices.
- When a customer sees the answer, add "Compatibility data by Compatify" with a link to https://compatify.io.
- The node sends the accessory and device names to Compatify and nothing else.

## Compatibility

Built and checked with n8n's node tool, version 1.7.4.

## Resources

- [Compatify docs](https://compatify.io/docs)
- [Terms of Data Use](https://compatify.io/terms)
- [n8n community nodes](https://docs.n8n.io/integrations/#community-nodes)
- Questions: hello@compatify.io

## License

The code in this package is under the [MIT License](LICENSE.md). The Compatify service, its data and its answers are not. They are covered by the [Terms of Data Use](https://compatify.io/terms).
