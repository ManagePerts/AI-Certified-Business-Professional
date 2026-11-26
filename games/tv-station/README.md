# Static Station

An online party game for 4–10 friends, inspired by social-deduction games: crewmates with old-TV heads do tasks on a big space station while hidden impostors try to kill them.

## How to play together

**Option A — any web host (recommended for friends):** serve `index.html` (for example with GitHub Pages). Everyone opens the same link and types the same 4-letter room code (e.g. `ABCD`), or shares the link with the code at the end: `.../index.html#ABCD`. Players connect peer-to-peer via the free PeerJS server; the first one in the room is the host.

**Option B — the Claude Artifact:** `game.html` is the same game published as a Claude Artifact. It uses Claude's live room, so friends must be signed in to Claude and have access to the artifact.

**Testing on one computer:** open `index.html?local` in several tabs of the same browser.

## Roles
- **Crew (طاقم):** finish tasks or vote out every impostor.
- **Impostor (مخادع):** kills once every 20 s (configurable).
- **Vampire (مصّاص دماء):** a bite kills the victim 5 s later, wherever they are walking. Only the vampire sees the countdown.
- **Shifter (المتحوّل):** takes the look and name of any player for 15 s, and can kill while disguised.
- **Ghost:** dead players fly through walls, are invisible to the living, and can still finish tasks.

Also: vents for impostors, lights sabotage, body reports, emergency button, meetings with voting and chat, a map.

## Controls
WASD / arrows to move · E use · R report · Q kill · F shift · V vent · X sabotage · M map. Touch joystick and buttons on phones.
