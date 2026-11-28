# World News in One Image — Saturday 28 November 2026

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/khaliefk/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/khaliefk/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

A newspaper front page that sums up the world's news of Saturday 28 November 2026 in a single 1024x1024 image. Six stories, six regions, each with its source.

## The six stories

1. **Afghanistan, Kunar** — Blast beside school kills seven pupils. An explosives depot blew up next to a middle school in Asadabad; about 99 people were hurt, most of them children. (AP / Reuters)
2. **Australia, Victoria** — Labor loses Victoria after 12 years. The Liberals won a landslide; Jess Wilson is set to become the state's first popularly elected woman premier. (AP)
3. **Taiwan** — Taiwan votes as China sends warplanes. Voters chose mayors and councils in 22 places and voted on nuclear power's return, as 33 Chinese warplanes circled the island. (Reuters / AP)
4. **Ukraine–Russia** — Russia claims 1,246 drones downed. Moscow says it shot down a record drone wave after dark; Kyiv offered a Black Sea ceasefire to keep food exports open. (Reuters)
5. **Saudi Arabia** — Houthi missile aimed at Riyadh shot down. Saudi defences destroyed a cruise missile headed for the capital, the third weapon type fired at the country in 72 hours. (Reuters / AP)
6. **Kenya, Mombasa** — Cult leader convicted over 123 deaths. A court convicted Paul Mackenzie for the deaths of 123 followers told to fast to death in Shakahola forest. (AP / Reuters)

All six stories happened, or were first reported, on 28 November 2026.

## How it works

`main.ts` (Node 22, standard library only) draws the whole front page in code: a masthead with the date, six panels with a drawn pictogram, headline, short summary and source line each, then a footer naming the sources. It writes the PNG to `/output/entry.png` with a small built-in PNG encoder (raw RGB + zlib + CRC32). No network, no assets, no randomness — two runs produce byte-identical output.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Output: `entry.png`, 1024x1024, under 1 MiB.

## Entry

Built for the [make.fun bounty news-image-20261128](https://make.fun/bounty/news-image-20261128): sum up 28 November's world news in one image. License: MIT.
