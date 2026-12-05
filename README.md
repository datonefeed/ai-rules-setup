<p align="center">
  <img src="assets/banner.svg" alt="ai-rules-setup" width="880">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A518-green.svg" alt="Node 18+">
  <img src="https://img.shields.io/badge/dependencies-0-brightgreen.svg" alt="zero dependencies">
</p>

<p align="center"><b>English</b> · <a href="README.vi.md">Tiếng Việt</a></p>

# ai-rules-setup

**One source of rules, short pointers, and a memory store that is checked for rot.**

> **Demo GIF — not recorded yet.** Record a 15–20 second clip following
> [docs/demo-script.md](docs/demo-script.md), save it as `assets/demo.gif`, and replace this
> block with the image line that file shows.

## The problem

A project had two rule files for its frontend: one for agent tool A, one for agent tool B, kept in
sync by hand. Tool B's file was updated constantly. Tool A's was not.

The stale copy still described the project as it had been at the very beginning, and was missing
every rule agreed since. An agent read the stale copy. It did not misbehave — it **followed the
rules it was given**. No file was broken. No command went red. Nobody noticed, until someone
happened to open both files side by side.

The lesson is not "keep both files updated". The lesson is **do not have two.**

## Three layers, and what goes where

| Layer | Where | Who sees it |
|---|---|---|
| **Shared project rules** | one file, **in git** | everyone, every tool |
| **Personal working rules** | **outside git**, on your machine | only you |
| **Memory** | indexed store, loaded on demand | one note at a time, when relevant |

Every other rule file in the same directory is a **short pointer** — a few lines naming the real
source. Not a copy. A copy drifts, and nothing breaks at the moment it drifts.

## What this does

| Command | What it does |
|---|---|
| `/ai-rules-setup:audit` | Read-only. Finds rule files copied into several versions, pointers that are too long or name no source, exceptions with no date, dead memory links, notes missing from the index — then ranks them and says what to fix first |
| `/ai-rules-setup:init` | Sets up the three layers for a project, with a real source file and short pointers |
| `/ai-rules-setup:memory` | Writes a new memory note in the right shape: frontmatter, a reason, how to apply it, a date |

Plus a read-only **arbiter agent** for when two rule files contradict each other. It checks the
running code first, then dated decisions, then dated memory — and asks a human when the evidence
runs out. It explicitly does **not** pick whichever file is newer.

## Install

```bash
claude plugin marketplace add datonefeed/ai-rules-setup
claude plugin install ai-rules-setup@agent-rules-marketplace
```

One step, Claude Code 2.1.275+ — inside a session:

```
/plugin install ai-rules-setup --marketplace datonefeed/ai-rules-setup
```

or from a shell:

```bash
claude plugin install ai-rules-setup --marketplace datonefeed/ai-rules-setup
```

Try it without installing:

```bash
git clone https://github.com/datonefeed/ai-rules-setup
claude --plugin-dir ./ai-rules-setup
```

Needs Node 18 or newer. No npm install.

### "Host key verification failed" when installing or updating

Claude Code fetches the plugin with git. It tries SSH first and falls back to HTTPS when SSH fails -
but not when your machine has never seen GitHub's SSH host key: then it stops at
`No ED25519 host key is known for github.com … Host key verification failed`. Add the key once,
after checking its fingerprint against GitHub's official page ("GitHub's SSH key fingerprints"):

```bash
ssh-keyscan -t ed25519 github.com > github.key
ssh-keygen -lf github.key        # must print the ED25519 fingerprint published by GitHub
cat github.key >> ~/.ssh/known_hosts
```

Do not add the key if the fingerprint differs. Then run the install or `claude plugin update` again.

## Quick start

```bash
/ai-rules-setup:audit
```

It reads, reports, and changes nothing.

There is a worked exercise in [`examples/booking-app/`](examples/booking-app/): two rule files that
contradict each other on whether deletes are soft or hard, a memory store with a dead link, and
real code that settles the argument. Both scripts are **red** on it, deliberately — fixing it is
the exercise.

## What the scripts actually check — and what they cannot

This is the most important section in this README.

| Checked | Not checked |
|---|---|
| how many rule files exist in a directory | whether what they say is true |
| whether a pointer is short | whether a pointer is *correct* |
| whether a pointer names the real source | **whether two files contradict each other** |
| whether an exception carries a date | whether the exception is still justified |
| whether a memory link resolves | whether the memory is still accurate |

**Two eight-line files saying the exact opposite will both pass.** Comparing meaning requires
understanding meaning, and a text-matching script does not have it. The real defence is not having
two files — which is why the whole package is built around that, and why there is an arbiter agent
for the cases where you already do.

Saying this plainly is deliberate: a tool that overstates what it guards is worse than no tool,
because people stop looking.

## Benchmark

There is no benchmark for ai-rules-setup yet, so this README makes no measured claim about how much it helps. What backs the
behaviour described here is the test suite (`node --test "tests/*.test.mjs"`, no Claude, no network). The one plugin in
the trio with a measured benchmark is html-to-code-handoff - see its
[`benchmarks/`](https://github.com/datonefeed/html-to-code-handoff/tree/main/benchmarks).

## Part of a trio

Three plugins that each run alone and connect through **versioned files**, never by calling each
other:

```
  design file
       │
       ▼
  ① scan  ② convert  ③ review   html-to-code-handoff   →  parity-table v1
       │  ↘ a repeated mistake?
  ④ new                          rules-to-tests        →  rules.json v1
       │  ↘ a lesson worth keeping?
  ⑤ memory                       ai-rules-setup  (this one)  →  lessons v1
```

| Repo | Use it when |
|---|---|
| [html-to-code-handoff](https://github.com/datonefeed/html-to-code-handoff) | A design has to become code, and every gap - including places where the design contradicts itself - must reach a person instead of being settled quietly |
| [rules-to-tests](https://github.com/datonefeed/rules-to-tests) | The same mistake keeps coming back and writing it down again has stopped working |
| **ai-rules-setup** (this one) | Agent rules have sprawled, or two rule files have drifted apart |

Each arrow is **one two-line suggestion** (what to do next; how to install it and how to turn hints off), never an automatic call. Turn the suggestions off
with `PLUGIN_TRIO_HINTS=0`. File formats: [docs/interop.md](docs/interop.md) — identical in all
three repos. Install all three: [datonefeed/claude-plugins](https://github.com/datonefeed/claude-plugins).

> **About the cross-plugin hints.** `PLUGIN_TRIO_HINTS=0` turns off the **generated hint line**.
> It does not remove the prose in the skill that says a next step exists — that is instruction for
> the model, not a switch. Set the variable in the shell environment you launch Claude Code from.
>
> **Do not register two marketplaces for the same plugin.** Pick **one**: either this repo's own
> marketplace, or the shared `datonefeed/claude-plugins`.

## Several agent tools on one project

Two people using two different agent tools on the same repository is how the drift above started.
The fix is not a file per tool — it is **one real file plus one short pointer per tool**, and a
written boundary for who owns which part of the code.

[references/multi-agent.md](references/multi-agent.md) ·
[references/one-source-of-truth.md](references/one-source-of-truth.md)

## What the hook does, and how to turn it off

One hook, on `SessionStart`. It checks the working directory for structural drift — several rule
files, an over-long pointer — and prints a one-line reminder if it finds any.

```bash
node "${CLAUDE_PLUGIN_ROOT}/hooks/rules-drift-warning.mjs"
```

It **never blocks** (always exits 0, on every branch including errors), **never writes** anything
into your project, and **never touches the network**. It respects a project's `.rules-allow.json`
exemptions, and it stays silent when the rule set is clean — so installing the plugin changes
nothing until there is something to say.

Turn it off: `/plugin disable ai-rules-setup`, or delete `hooks/hooks.json` from your copy.

## Limits — read this before trusting it

- **Structure, not content.** See the table above. This is the limit that matters.
- **The arbiter agent is read-only and can be wrong.** It reports its confidence and what evidence
  it used; it does not edit anything.
- **A memory store is only as good as its index.** A note nobody links to and nobody indexes will
  never be loaded, however well written.
- `claude plugin eval` ships with 5 cases but **has never been run**; see `CHANGELOG.md`.

**Non-interactive runs (`claude -p`, CI, one agent calling another).** Nobody is there to approve
anything, so three things behave differently - seen in independent trial runs (CHANGELOG), not assumed:

- **Writing files is refused by default.** `init` writes into your project; `memory` writes into your agent's memory store, which is usually
  outside the project (for Claude Code, `~/.claude/projects/<project>/memory/`). Run with `--permission-mode acceptEdits`, or
  approve interactively. This plugin deliberately does **not** pre-grant `Write` or `Edit`: that
  would let it write anywhere in your project without asking, every time a skill runs.
- **Your project's own test command is refused** (`npm test`, `node --test`…). The plugin does not
  grant itself permission to run your code. To let a skill run your tests, grant exactly that, for
  example `--allowedTools "Bash(npm test *)"`.
- **The plugin's own scripts are pre-approved**, as single Bash commands. Its reference docs sit
  outside your working directory, so reading them directly is refused too; skills print them with
  `scripts/read-doc.mjs` instead.

## Known issues

Open medium and minor issues for this version - each with what happens, why it is not fixed yet, and
how to work around it - are listed in [docs/known-issues.md](docs/known-issues.md). Severe issues
(a green result on something broken, lost or overwritten user data, a main command that does not run)
are fixed before a release, not listed there. Decisions behind recent changes, with the measurements
and the dissent, are in [docs/decisions/](docs/decisions/).

## Contributing

Start with [docs/issues-draft.md](docs/issues-draft.md) — five scoped tasks with the file to change
and the condition for done.

One rule above all others: **new behaviour needs a test, and the test must be able to fail.** Break
the thing your new test guards, run it, confirm it goes red, and paste that red run into the pull
request. `node --check` passing is not evidence.

- [CONTRIBUTING.md](CONTRIBUTING.md) · [AGENTS.md](AGENTS.md) (the real rules of this repo)
- [docs/roadmap.md](docs/roadmap.md) — ten things deliberately **not** built, each with its reason
- [SECURITY.md](SECURITY.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

## Licence

MIT.
