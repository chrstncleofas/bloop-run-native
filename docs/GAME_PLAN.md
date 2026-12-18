# Bloop Run: QA findings at plano

Petsa: 2026-12-18. Na-test: commit `2c62516`, web build sa `localhost:8081`, 812×375 (phone landscape) at 1024×768.

## Direksyon

Original na underwater comedy runner. Ang hinihiram lang sa SpongeBob games ay ang **pakiramdam**: masaya, kakatwa, makulay, maraming reaksyon ang characters. Walang kinokopyang pangalan, itsura, lugar, linya o tunog.

Bakit: ang [Google Play IP policy](https://support.google.com/googleplay/android-developer/answer/9888072) ay nagbabawal ng content na walang lisensya. Bukod dito, sinasabi ng `ASSETS.md` na 100% original ang lahat ng art, na hindi na totoo sa kasalukuyang build. May original na cast na sa `PLAN.md` at `STORE_LISTING.md` (Bloop, Puffy, Shelby, Zippy, Gilda, Gloom Maw), kaya doon babalik.

## Resulta ng live test

### Gumagana
- Title, Stages, Shop (naka-lock, pagbili, pagpili), Gallery, Settings
- Pause, game over, stage clear, final victory screen
- Boss: nag-activate ang arena, namatay sa 3 stomp, at nagbukas ang gate
- Reset Progress (may confirm)
- `tsc` pasado, 15/15 jest tests pasado, walang lint error na lumabas

### Mga problema

| # | Priority | Problema |
|---|----------|----------|
| 1 | P0 | SpongeBob names, characters at props sa buong game |
| 2 | P1 | `LIVES 0` pero puno ang ♥♥♥ sa game over |
| 3 | P1 | Walang tutorial; keyboard hint ang nasa pause screen kahit touch |
| 4 | P1 | Game over at stage clear: kulang sa stats at dahilan para umulit |
| 5 | P1 | Settings: pagkatapos ng Reset Progress, lumalapad ang page (894px sa 812px na screen) at naputol ang kaliwa. Web pa lang nakita |
| 6 | P1 | Natatakpan ng `<` `>` ang ibabang kaliwa ng laro; may side bands sa phone |
| 7 | P1 | Mahina ang babala sa humahabol (banner at pink na guhit sa gilid) |
| 8 | P2 | Shop: nakatago ang presyo habang naka-lock; putol ang ikalimang card |
| 9 | P2 | Gallery: `???` na walang hint |
| 10 | P2 | Boss na parang gray na bilog; goal na dilaw na bilog at gray na kahon |
| 11 | P2 | Siksik ang background decor sa likod ng buttons at cards |
| 12 | P2 | BACK button na iba-iba ang puwesto; "130 tiles" sa stage cards |
| 13 | P2 | Flat ang platforms at tubig; mahirap makita kung nasaan ang water zone |
| 14 | P2 | Final victory: iisang button, walang celebration o replay |

### Hindi pa na-test
Totoong phone, sabay na pagpindot, tunog, haptics, hirap ng game, at buong paglalaro ng Stage 2–3 mula simula hanggang dulo. Inilipat ko ang player gamit ang debug access para marating ang mga parteng iyon.

## Creative direction

**Mundo: Tidewick**, isang maliit na bayan sa ilalim ng dagat na gawa sa mga itinapong gamit (teapot na bahay, payong na palengke, lumang bota na bakery).

**Bida: Bloop**, kumikinang na sea blob na may antenna. Ang antenna ang personalidad niya: tumitindig kapag takot, lumalaylay kapag nasaktan, at ilaw sa madilim na lugar.

**Kontrabida: Gloom Maw**, dambuhalang anino na lumulunok ng liwanag. Dumidilim ang gilid ng screen habang papalapit, kaya kita ang panganib nang walang text.

**Signature mechanic: Bubble Burst.** Isang pindot sa ere para sa maikling dash pataas na may iiwang bubble na puwedeng talbugan. Isa lang hanggang makalapag.

**Kuwento:** Ninakaw ni Gloom Maw ang Lantern Pearl ng bayan. Bawat stage ay nagbabalik ng isang piraso ng ilaw, at nagkakakulay ulit ang bayan sa title screen.

| World | Bagong mekaniks | Boss moment |
|---|---|---|
| Glow Meadows | Bouncy anemone; turo sa talon at stomp | Habulan |
| Kelp Forest | Agos ng tubig, kelp na pangduyan | Pugad ng eel |
| Deep Rock | Dilim na antenna ang ilaw | King Claw, 3 phase |

**Dahilan para umulit:** 3 Glow Shells bawat stage (nakatago), at medal para sa oras at walang tama. Ang shells ang nagbubukas ng mga palamuti sa bayan.

## Plano

| Phase | Laman | Tapos kapag |
|---|---|---|
| 0 | Alisin ang lahat ng third-party content, ibalik ang original na cast | Walang lumalabas sa search ng lumang pangalan maliban sa save migration; totoo na ulit ang `ASSETS.md` |
| 1 | Iisang health system, bugs 4–6, touch tutorial | Walang magkasalungat na HUD; walang horizontal overflow sa 812×375 |
| 2 | Game feel: hit stop, camera look-ahead, particles, babala ng Gloom Maw, Bubble Burst | Ramdam at nasusukat sa test ang bawat isa; gumagana ang Reduce Motion |
| 3 | Art: Tidewick, depth ng platforms, boss at goal | Nababasa ang player, kalaban at butas sa 812×375 |
| 4 | Menu, Shop, Gallery, Stages, shells at medals | Kita ang presyo at hint; pare-pareho ang BACK |
| 5 | Tunog, performance, totoong device | 60 fps sa Android phone; lahat ng screen na-test |

Bawat phase ay may sariling commit at live test. Isang AI agent lang ang sabay na gumagalaw sa repo.

## Research na pinagbatayan

- Game feel: [game feel checklist](https://forum.godotengine.org/t/game-feel-checklist-for-godot-4-hit-stop-trauma-shake-coyote-time-and-more/145340), [movement juice](https://developer.amazon.com/docs/gamemaker/juicing-your-movements.html). May coyote time, jump buffer at squash na ang game.
- Mga review ng [The Cosmic Shake](https://www.nintendolife.com/reviews/nintendo-switch/spongebob-squarepants-the-cosmic-shake): charm at humor ang nagdadala; iba-ibang theme ang kinagigiliwan; reklamo ang pag-uulit at walang saysay na collectibles.
- Touch targets: [Apple game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls.md) at [NN/g](https://www.nngroup.com/articles/touch-target-size/): hindi bababa sa 44pt o 48dp.
- Rendering: [React Native Skia](https://github.com/wcandillon/react-native-skia), may Atlas para sa maraming sprites.
