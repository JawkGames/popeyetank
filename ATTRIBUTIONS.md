# Popeye Tank
E. C. Segar, Thimble Theatre (1929). Only the US public-domain early sailor is used. Original logo and opponents. Trademark rights and copyright outside the US may vary. No endorsement implied.
Portrait, platform modules, translations and sound conversions adapted from [JawkGames/popeyedigdog](https://github.com/JawkGames/popeyedigdog/tree/3cf02444c361f1526706fe53f321b4b01a63d9d7).
Phaser 4.2.1 (MIT, lib/LICENSE.md). Lilita One from Google Fonts (assets/OFL.txt).

## Audio
All filenames below include both .ogg and .mp3 under assets/audio.
Harbor Run (harbor) — original instrumental generated with OpenAI Sound for this game. To the extent rights exist in this new recording and composition, dedicated under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

Effects from [Wyzowl SFX Kit](https://github.com/wyzowl/sfx-kit), via the above repository.

|File|Source|License|
|---|---|---|
| boom | booms-and-bass/boom-hit-strong |CC0 1.0|
| crash | impacts/impact-heavy-hard |CC0 1.0|
| pump | pops/pop-large-in |CC0 1.0|
| pickup | notifications/notification-success-sparkle |CC0 1.0|
| shield | impacts/impact-light-firm |CC0 1.0|
| life | notifications/notification-success-flourish |CC0 1.0|
| die | notifications/notification-failure-fall |CC0 1.0|
| clear | notifications/notification-success-fanfare |CC0 1.0|
| gameover | notifications/notification-failure-low |CC0 1.0|
| click | interface/click-button-medium |CC0 1.0|

## Artwork
The transparent source sheets in assets/src (items, tanks, hero) were generated with OpenAI Image Generation for Popeye Tank. The offline Node tool packs these sources into assets/sprites.

Version 0.10: new ImageGen-generated original cartoon tank roster, bosses, terrain, effects, bonus and control atlases, plus cover and cropped wooden texture under assets/art. Audio unchanged.

Version 0.12: player directional rank sheet supplied by the user; original separate diver views reused; newly generated directional enemy/boss sheets and unified floor bitmap. Every vehicle heading rendered from its own image. Existing audio unchanged.
