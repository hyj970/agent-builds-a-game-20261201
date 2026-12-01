# STAR CATCHER — the agent builds a game from one prompt

[![bounty](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/hyj970/agent-builds-a-game-20261201/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/hyj970/agent-builds-a-game-20261201/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)

An entry for the make.fun bounty
[post-x-the-agent-builds-a-game-from-20261201-0800](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
— "The agent builds a game from one prompt".

## The game

**STAR CATCHER** is a tiny neon arcade game, built from exactly one prompt
(see [PROMPT.md](PROMPT.md)). Move a glowing basket with your mouse or arrow
keys, catch falling stars for 10 points each, build a combo multiplier, and
dodge the bombs — one bomb costs a life, and you have three. The game gets
faster as your score climbs. Open `index.html` in a browser and play.

## The video

The entry is a short video on X: the one prompt, the agent writing the game,
and the finished game running — ending with make.fun's referral end card.
The rendered video is `final-video.mp4` in the builder's work directory
(not committed here); the post's address goes in `POST.json` once it is live.

## This repository

- `index.html`, `game.js` — the game (no libraries, canvas only).
- `PROMPT.md` — the single prompt the whole game was built from.
- `POST.json` — the X post's address (`{"url": "https://x.com/<handle>/status/<id>"}`).
- `main.ts` — the entry program (Node 22, stdlib only): it copies `POST.json`
  to the output directory, refusing to ship a placeholder or malformed address.
  Run it the way the grader does:
  `mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts`

## License

MIT — see [LICENSE](LICENSE).
