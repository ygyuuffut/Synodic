![SYNODIC BANNER](https://raw.githubusercontent.com/ygyuuffut/Synodic/refs/heads/main/Images/Synodic%20Banner.png)

# SYNODIC 1.2.0

SYNODIC adds a portrait interface to Slay the Giantess. The current [Core source](SYNODIC/) pairs LUNAR API 1.1 and MOONSHINE 1.2.0 for the **STG 0.3000 full PC game and free demo**.

[Releases](https://github.com/ygyuuffut/Synodic/releases) · [Release notes](RELEASE_NOTES.md) · [Changelog](CHANGELOG.md) · [Report an issue](https://github.com/ygyuuffut/Synodic/issues) · [License](LICENSE)

## Getting started

1. Keep your original STG HTML and back up important saves. Use separate browser profiles for the two editions to avoid sharing save slots.
2. Select `synodic-core-1.2.0.zip` on the Releases page when available. Verify the archive against `SHA256SUMS.txt` and your original file against the corresponding entry in `manifest.json`. The game is supplied separately.
3. [THEIA](https://github.com/ygyuuffut/Theia) installer support for this Core will be updated and tested separately. Wait for confirmation from THEIA before installing. Avoid forcing an unsupported version.

## What's new

- Swipe through 19 illustrated tutorial topics, plus two more in the demo.
- Replay animated scenes, inspect card gains and losses, and keep your audio settings across reloads.
- In the demo, see which Compendium entries need the full game and return to the main menu at any of the seven endings.

## Source and support

The active runtime lives under [SYNODIC/](SYNODIC/). The matching `synodic-source-1.2.0.zip` includes the release builder, source inventory and rebuild instructions. GitHub’s automatic source download has a different file list.

When filing an issue, include the game edition, browser, viewport dimensions and steps to reproduce. Remove personal information from screenshots and logs before sharing them.

## Known issues

A Chrome renderer crash (Error 5) was previously observed on mobile. Its cause remains undetermined. A renderer exit can happen outside JavaScript, so SYNODIC Recovery may have no diagnostic record.
