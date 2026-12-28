# Popeye Tank
E. C. Segar, Thimble Theatre (1929). Only the US public-domain early sailor is used. Original logo and opponents. Trademark rights and copyright outside the US may vary. No endorsement implied.
Portrait, platform modules, translations and sound conversions adapted from [JawkGames/popeyedigdog](https://github.com/JawkGames/popeyedigdog/tree/3cf02444c361f1526706fe53f321b4b01a63d9d7).
Phaser 4.2.1 (MIT, lib/LICENSE.md). Lilita One from Google Fonts (assets/OFL.txt).

## Audio
All filenames below include both `.ogg` and `.mp3` under `assets/audio`, mastered and mixed from verified CC0 1.0 (Public Domain) studio recordings and orchestral tracks.

### Music
| File | Source | Author | License |
|---|---|---|---|
| menu | [Merchants and Sea Salt](https://opengameart.org/content/merchants-and-sea-salt) | NBJDLukasAbsolute | CC0 1.0 |
| harbor | [Battle Theme A](https://opengameart.org/content/battle-theme-a) | cynicmusic | CC0 1.0 |
| boss | [Boss Battle Music (Epic Boss Battle Seamlessly Looping)](https://opengameart.org/content/boss-battle-music) | Juhani Junkala (SubspaceAudio) | CC0 1.0 |

### Sound Effects
| File | Sources (all CC0 1.0) |
|---|---|
| fire | Cannon Fire (Thimras, OpenGameArt) + Impact Sounds & RPG Audio (Kenney, kenney.nl) |
| fire_heavy | Cannon Fire (Thimras) + 25 CC0 Bang SFX (rubberduck) + Impact Sounds (Kenney) |
| fire_max | Cannon Fire (Thimras) + 25 CC0 Bang SFX (rubberduck) + Impact Sounds (Kenney) |
| fire_enemy | Dull Explosion (OpenGameArt) + 25 CC0 Bang SFX (rubberduck) |
| hit_brick | 75 CC0 Breaking/Falling/Hit SFX (rubberduck) + Impact Sounds (Kenney) |
| hit_steel | Impact Sounds (Kenney) + 75 CC0 Breaking/Falling/Hit SFX (rubberduck) |
| break_steel | Impact Sounds (Kenney) + Cannon Hit Cannon (Thimras) + 75 CC0 Breaking/Falling/Hit SFX (rubberduck) |
| hit_armor | Impact Sounds (Kenney) + 75 CC0 Breaking/Falling/Hit SFX (rubberduck) |
| clash | Impact Sounds (Kenney) + 75 CC0 Breaking/Falling/Hit SFX (rubberduck) |
| boom | Cannon Hit (Thimras) + 25 CC0 Bang SFX (rubberduck) + Dull Explosion (OpenGameArt) |
| boom_boss | Cannon Hit (Thimras) + Chunky Explosion (Joth) + 50 CC0 Sci-Fi SFX (rubberduck) |
| upgrade | Impact Sounds & RPG Audio (Kenney) + Steam Release Sounds (bart) + SoundPack01 Upper01 (wobbleboxx, OpenGameArt) |
| shield_on | Space Ship Shield Sounds (bart, OpenGameArt) + RPG Audio (Kenney) |
| shield | Impact Sounds (Kenney) + Space Ship Shield Sounds (bart) |
| freeze | Freeze Spell (artisticdude) + Ice Spells (bart) + Impact Sounds (Kenney) |
| fortify | RPG Audio & Impact Sounds (Kenney) |
| anchor | Impact Sounds (Kenney) + 25 CC0 Bang SFX (rubberduck) + Cannon Hit (Thimras) |
| boost | RPG Audio, Interface Sounds & Music Jingles (Kenney) |
| life | Music Jingles (Kenney) |
| boss_horn | Generic Horn Sound (StumpyStrust, OpenGameArt) |
| meteor | 50 CC0 Sci-Fi SFX & 25 CC0 Bang SFX (rubberduck) + Impact Sounds (Kenney) |
| warp | 50 CC0 Sci-Fi SFX (rubberduck) |
| die | Cannon Hit (Thimras) + Impact Sounds & Interface Sounds (Kenney) |
| clear | [Victory](https://opengameart.org/content/victory) (celestialghost8, OpenGameArt) + Impact Sounds (Kenney) |
| gameover | [Game Over Theme — No Hope](https://opengameart.org/content/game-over-theme) (CleytonKauffman, OpenGameArt) + Impact Sounds (Kenney) + 50 CC0 Sci-Fi SFX (rubberduck) |
| click | Interface Sounds (Kenney) |

## Artwork
The transparent source sheets in assets/src (items, tanks, hero) were generated with OpenAI Image Generation for Popeye Tank. The offline Node tool packs these sources into assets/sprites.

Version 0.10: new ImageGen-generated original cartoon tank roster, bosses, terrain, effects, bonus and control atlases, plus cover and cropped wooden texture under assets/art. Audio unchanged.

Version 0.12: player directional rank sheet supplied by the user; original separate diver views reused; newly generated directional enemy/boss sheets and unified floor bitmap. Every vehicle heading rendered from its own image. Existing audio unchanged.

Version 0.18: newly generated 4×4 transparent combat & upgrade VFX atlas (`assets/art/fx.webp`) and complete CC0 realistic studio audio & orchestral music overhaul under `assets/audio/`.
