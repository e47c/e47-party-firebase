# Anime Draft 2 · rating edition 2

**1000 playable cards** · 831 inherited and 169 added. [Expansion notes and sources](SOURCES.md) · [Expansion stats](expansion.json) · [Individual scores and flags](ratings.json) · [Role definitions](role-basis.json) · [Versions and feat notes](basis.js) · [Raw ratings](data.js) · [Intake queue](needs-review.json)

These are editorial game ratings. The franchises do not publish this joint scoring system. The existing feat notes and rankings are the input. They have not been independently reconciled with all 18 Fandom wikis. The intake queue holds 2488 distinct additional pack IDs, including possible aliases and crossovers. These remaining candidates are excluded from the Draft pool. Verify the character, series, form, role evidence and artwork rights before promoting any. The first table after the distribution flags inherited entries whose notes mention uncertain or limited evidence. Major and lead classifications in signals.json are editorial and open to correction.

## Method

* Use the documented version for all roles. The 1–100 anchors in data.js range from absent ability (1–10) to the best demonstrated feats (97–100). Existing Mixed multipliers remain unchanged.
* Power (55%) uses the mean of the three strongest of eight non-Classic stats, or Death Note's six mental stats. Combine 65% within-series percentile of that mean with 35% of the mean times (0.65 + 0.35 × average of the series physical and special multipliers). This gives specialist feats weight without treating every series ceiling as identical.
* Plot (25%) scores viewpoint leads 100, central allies or antagonists who drive major arcs 65, supporting cast 25.
* Fame (20%) uses the game's 2026-12-14 AniList snapshot for inherited entries and the frozen 2026-10-10 series pack snapshot for additions. Average the within-series percentile and 100 × log(1 + favourites) / log(1 + 39406). Percentiles use tied midranks from 0 to 100. Round components and weighted total to two decimals.
* Mythical ≥83, Legendary ≥70, Epic ≥57, Rare ≥40, otherwise Common. Cumulative seats at or above each cutoff are limited to 3%, 12%, 30%, 55% respectively rounded up, with two Mythicals maximum. Resolve equal scores by power, favourites, then lower ID. Overflow goes to the next eligible tier. No minimum quota. Auction bonuses remain 8/6/4/2/0. A revised tier can therefore affect the bonus, never the underlying role score.

Series | Before | Added | Total | Common | Rare | Epic | Legendary | Mythical
---|---:|---:|---:|---:|---:|---:|---:|---:
onepiece | 66 | 16 | 82 | 36 | 21 | 15 | 8 | 2
naruto | 56 | 11 | 67 | 30 | 16 | 12 | 7 | 2
dragonball | 53 | 10 | 63 | 28 | 16 | 11 | 6 | 2
jjk | 50 | 11 | 61 | 27 | 15 | 11 | 6 | 2
demonslayer | 45 | 8 | 53 | 23 | 14 | 9 | 6 | 1
bleach | 62 | 13 | 75 | 33 | 19 | 14 | 7 | 2
aot | 44 | 10 | 54 | 24 | 13 | 10 | 5 | 2
mha | 56 | 13 | 69 | 31 | 17 | 12 | 7 | 2
hxh | 57 | 10 | 67 | 30 | 16 | 12 | 7 | 2
deathnote | 32 | 6 | 38 | 17 | 9 | 7 | 3 | 2
chainsaw | 37 | 7 | 44 | 19 | 11 | 8 | 4 | 2
blackclover | 49 | 10 | 59 | 26 | 15 | 10 | 6 | 2
jojo | 64 | 10 | 74 | 33 | 18 | 14 | 7 | 2
rezero | 44 | 9 | 53 | 23 | 14 | 9 | 5 | 2
fireforce | 35 | 10 | 45 | 20 | 11 | 8 | 4 | 2
frieren | 32 | 6 | 38 | 17 | 9 | 7 | 3 | 2
gachiakuta | 26 | 4 | 30 | 13 | 9 | 4 | 3 | 1
windbreaker | 23 | 5 | 28 | 12 | 7 | 5 | 3 | 1

## Tier changes from the original Draft 2 pool

The larger series pools shift relative ranks and increase some tier caps. Applying the same formula to the original and expanded pools changes 158 inherited tiers. Their role values stay fixed. Only the rarity bonus in Auction is affected.

Series | Character | ID | Previous | Expanded | Auction bonus
---|---|---:|---|---|---
onepiece | Donquixote Doflamingo | 2754 | epic | legendary | 4 → 6
onepiece | Sanji | 305 | epic | legendary | 4 → 6
onepiece | Charlotte Katakuri | 124077 | rare | epic | 2 → 4
onepiece | Crocodile | 2749 | rare | epic | 2 → 4
onepiece | Franky | 64 | rare | epic | 2 → 4
onepiece | Charlotte Linlin | 54495 | rare | epic | 2 → 4
onepiece | Kouzuki Oden | 149797 | rare | epic | 2 → 4
onepiece | Rob Lucci | 5677 | common | rare | 0 → 2
onepiece | Vegapunk | 282077 | common | rare | 0 → 2
onepiece | Magellan | 22618 | common | rare | 0 → 2
onepiece | Ryuuma Shimotsuki | 17178 | common | rare | 0 → 2
onepiece | Caesar Clown | 61603 | common | rare | 0 → 2
onepiece | Queen | 131427 | common | rare | 0 → 2
onepiece | Aramaki | 271788 | common | rare | 0 → 2
naruto | Pain | 3180 | epic | legendary | 4 → 6
naruto | Obito Uchiha | 3149 | epic | legendary | 4 → 6
naruto | Shisui Uchiha | 22893 | rare | epic | 2 → 4
naruto | Tobirama Senju | 12465 | rare | epic | 2 → 4
naruto | Shikamaru Nara | 2007 | rare | epic | 2 → 4
naruto | Rock Lee | 306 | rare | epic | 2 → 4
naruto | Sasori | 1900 | common | rare | 0 → 2
naruto | Yamato | 2006 | common | rare | 0 → 2
naruto | Konan | 3179 | common | rare | 0 → 2
naruto | Mei Terumi | 23478 | common | rare | 0 → 2
naruto | Kakuzu | 3178 | common | rare | 0 → 2
dragonball | Cell | 3908 | epic | legendary | 4 → 6
dragonball | Master Roshi | 6167 | rare | epic | 2 → 4
dragonball | Krillin | 2159 | rare | epic | 2 → 4
dragonball | Bulma | 678 | rare | epic | 2 → 4
dragonball | Dabura | 6132 | common | rare | 0 → 2
dragonball | Bardock | 6122 | common | rare | 0 → 2
dragonball | Gamma 2 | 252133 | common | rare | 0 → 2
dragonball | King Piccolo | 9767 | common | rare | 0 → 2
jjk | Mahito | 133702 | epic | legendary | 4 → 6
jjk | Kenjaku | 289584 | epic | legendary | 4 → 6
jjk | Aoi Todo | 137975 | rare | epic | 2 → 4
jjk | Hajime Kashimo | 248143 | rare | epic | 2 → 4
jjk | Kinji Hakari | 197584 | rare | epic | 2 → 4
jjk | Rika Orimoto | 208533 | rare | epic | 2 → 4
jjk | Mei Mei | 157215 | common | rare | 0 → 2
jjk | Naobito Zenin | 188432 | common | rare | 0 → 2
jjk | Takako Uro | 283136 | common | rare | 0 → 2
jjk | Kokichi Muta | 210154 | common | rare | 0 → 2
jjk | Ryu Ishigori | 280468 | common | rare | 0 → 2
demonslayer | Tanjiro Kamado | 126071 | legendary | mythical | 6 → 8
demonslayer | Kyojuro Rengoku | 129133 | epic | legendary | 4 → 6
demonslayer | Inosuke Hashibira | 129130 | rare | epic | 2 → 4
demonslayer | Doma | 144591 | rare | epic | 2 → 4
demonslayer | Sakonji Urokodaki | 137773 | common | rare | 0 → 2
demonslayer | Daki | 139734 | common | rare | 0 → 2
demonslayer | Enmu | 139737 | common | rare | 0 → 2
demonslayer | Sabito | 137809 | common | rare | 0 → 2
demonslayer | Jigoro Kuwajima | 137775 | common | rare | 0 → 2
bleach | Grimmjow Jaegerjaquez | 1080 | epic | legendary | 4 → 6
bleach | Renji Abarai | 906 | rare | epic | 2 → 4
bleach | Rukia Kuchiki | 6 | rare | epic | 2 → 4
bleach | Coyote Starrk | 3212 | rare | epic | 2 → 4
bleach | Shinji Hirako | 1084 | rare | epic | 2 → 4
bleach | Kaname Tosen | 1085 | common | rare | 0 → 2
bleach | Orihime Inoue | 7 | common | rare | 0 → 2
bleach | Nelliel Tu Oderschvank | 4730 | common | rare | 0 → 2
bleach | Kugo Ginjo | 38471 | common | rare | 0 → 2
bleach | Ikkaku Madarame | 1151 | common | rare | 0 → 2
bleach | Ryuken Ishida | 1083 | common | rare | 0 → 2
aot | Bertholdt Hoover | 46488 | epic | legendary | 4 → 6
aot | Falco Grice | 125660 | rare | epic | 2 → 4
aot | Pieck Finger | 125603 | rare | epic | 2 → 4
aot | Gabi Braun | 125659 | rare | epic | 2 → 4
aot | Petra Ral | 62501 | common | rare | 0 → 2
aot | Nanaba | 71481 | common | rare | 0 → 2
aot | Floch Forster | 127703 | common | rare | 0 → 2
aot | Historia Reiss | 62481 | common | rare | 0 → 2
mha | Endeavor | 126158 | epic | legendary | 4 → 6
mha | Shoto Todoroki | 89220 | epic | legendary | 4 → 6
mha | Tenya Iida | 89222 | rare | epic | 2 → 4
mha | Gran Torino | 127428 | rare | epic | 2 → 4
mha | Lady Nagant | 225724 | rare | epic | 2 → 4
mha | Eijiro Kirishima | 89243 | rare | epic | 2 → 4
mha | Neito Monoma | 125450 | common | rare | 0 → 2
mha | Twice | 89589 | common | rare | 0 → 2
mha | Eri | 126093 | common | rare | 0 → 2
mha | Ryukyu | 145291 | common | rare | 0 → 2
mha | Re-Destro | 149184 | common | rare | 0 → 2
mha | Nejire Hado | 126843 | common | rare | 0 → 2
mha | Gang Orca | 149186 | common | rare | 0 → 2
hxh | Ging Freecss | 26 | epic | legendary | 4 → 6
hxh | Neferpitou | 12300 | epic | legendary | 4 → 6
hxh | Uvogin | 5836 | rare | epic | 2 → 4
hxh | Pakunoda | 5835 | rare | epic | 2 → 4
hxh | Knov | 82925 | rare | epic | 2 → 4
hxh | Genthru | 33300 | common | rare | 0 → 2
hxh | Palm Siberia | 34054 | common | rare | 0 → 2
hxh | Welfin | 83203 | common | rare | 0 → 2
hxh | Shoot McMahon | 29807 | common | rare | 0 → 2
hxh | Pariston Hill | 55071 | common | rare | 0 → 2
deathnote | L Lawliet | 71 | legendary | mythical | 6 → 8
deathnote | Teru Mikami | 1904 | epic | legendary | 4 → 6
deathnote | Rem | 1905 | rare | epic | 2 → 4
deathnote | Reiji Namikawa | 1929 | rare | epic | 2 → 4
deathnote | Anthony Rester | 23514 | common | rare | 0 → 2
chainsaw | Aki Hayakawa | 137081 | epic | legendary | 4 → 6
chainsaw | Darkness Devil | 212321 | rare | epic | 2 → 4
chainsaw | Hirofumi Yoshida | 162080 | rare | epic | 2 → 4
chainsaw | Violence Fiend | 157231 | common | rare | 0 → 2
chainsaw | Angel Devil | 152231 | common | rare | 0 → 2
chainsaw | Eternity Devil | 157240 | common | rare | 0 → 2
chainsaw | Beam | 157232 | common | rare | 0 → 2
blackclover | Liebe | 192196 | epic | legendary | 4 → 6
blackclover | Nacht Faust | 187268 | epic | legendary | 4 → 6
blackclover | Zagred | 161333 | rare | epic | 2 → 4
blackclover | Luck Voltia | 124449 | rare | epic | 2 → 4
blackclover | Rill Boismortier | 124457 | common | rare | 0 → 2
blackclover | Langris Vaude | 124975 | common | rare | 0 → 2
blackclover | Gadjah | 174452 | common | rare | 0 → 2
jojo | Funny Valentine | 20147 | epic | legendary | 4 → 6
jojo | Noriaki Kakyoin | 8945 | rare | epic | 2 → 4
jojo | Wamuu | 21965 | rare | epic | 2 → 4
jojo | Weather Report | 17675 | rare | epic | 2 → 4
jojo | Iggy | 21089 | common | rare | 0 → 2
jojo | Cioccolata | 130149 | common | rare | 0 → 2
jojo | Narciso Annasui | 24327 | common | rare | 0 → 2
jojo | Prosciutto | 78383 | common | rare | 0 → 2
jojo | Santana | 21963 | common | rare | 0 → 2
rezero | Subaru Natsuki | 88573 | legendary | mythical | 6 → 8
rezero | Emilia | 88572 | epic | legendary | 4 → 6
rezero | Garfiel Tinsel | 133847 | rare | epic | 2 → 4
rezero | Rem | 88575 | rare | epic | 2 → 4
rezero | Felt | 88574 | common | rare | 0 → 2
rezero | Daphne | 137527 | common | rare | 0 → 2
rezero | Louis Arneb | 175582 | common | rare | 0 → 2
rezero | Lye Batenkaitos | 174097 | common | rare | 0 → 2
rezero | Typhon | 137524 | common | rare | 0 → 2
fireforce | Joker | 135385 | epic | legendary | 4 → 6
fireforce | Iris | 130716 | rare | epic | 2 → 4
fireforce | Dragon | 198950 | rare | epic | 2 → 4
fireforce | Konro Sagamiya | 130852 | rare | epic | 2 → 4
fireforce | Assault | 161515 | common | rare | 0 → 2
fireforce | Vulcan Joseph | 143289 | common | rare | 0 → 2
fireforce | Tamaki Kotatsu | 130751 | common | rare | 0 → 2
fireforce | Karim Flam | 130790 | common | rare | 0 → 2
fireforce | Rekka Hoshimiya | 130789 | common | rare | 0 → 2
frieren | Stark | 184313 | legendary | mythical | 6 → 8
frieren | Flamme | 219733 | epic | legendary | 4 → 6
frieren | Ubel | 246057 | rare | epic | 2 → 4
frieren | Denken | 246058 | rare | epic | 2 → 4
frieren | Land | 321719 | common | rare | 0 → 2
frieren | Genau | 246055 | common | rare | 0 → 2
frieren | Qual | 315278 | common | rare | 0 → 2
frieren | Revolte | 331269 | rare | common | 2 → 0
gachiakuta | Semiu Grier | 298949 | rare | epic | 2 → 4
gachiakuta | Cthoni Andor | 298955 | common | rare | 0 → 2
gachiakuta | Dear Santa | 306959 | common | rare | 0 → 2
windbreaker | Jo Togame | 332991 | epic | legendary | 4 → 6
windbreaker | Toma Hiragi | 318248 | rare | epic | 2 → 4
windbreaker | Choji Tomiyama | 332992 | rare | epic | 2 → 4
windbreaker | Uryu Sakaki | 361916 | common | rare | 0 → 2
windbreaker | Seiryu Sakaki | 361915 | common | rare | 0 → 2
windbreaker | Akihiko Nirei | 255627 | common | rare | 0 → 2

## Inherited evidence review

A text check flagged 52 entries. This prioritizes a human review. An unflagged card still needs independent source verification.

Series | ID | Character | Existing evidence note
---|---:|---|---
onepiece | 2752 | Kuzan | v: present (Blackbeard). Ice logia froze the sea over kilometres; ten-day duel with Akainu (lost a leg). Calm thinker.
onepiece | 7453 | Bartholomew Kuma | v: Egghead (freed). Paw-Paw: repels anything incl. pain, memories and distance (teleport), pressure bombs; Pacifista cyborg body; flattened the Straw Hats at Sabaody.
onepiece | 4883 | Gol D. Roger | v: prime (flashbacks). Clashed evenly with Whitebeard and Garp, Kamusari, took on Rocks; Voice of All Things is his unique ability. No fruit.
onepiece | 46109 | Kaido | v: Wano. 'Strongest creature': survives everything (hurt only by Oden), Thunder Bagua, Azure Dragon form (flame breath, wind blades, flight); fought Big Mom evenly and beat Luffy twice.
naruto | 1662 | Gaara | v: War (Kazekage). Sand armour and the Ultimate Defence block nearly everything, Desert Coffin, held off Madara's meteor with Onoki; weak body under the sand.
naruto | 23475 | Onoki | v: war. Dust Release (atomises anything), flight, Weighted/Lightened Boulder; split Madara's meteor with Gaara.
dragonball | 76348 | Beerus | v: Super. God of Destruction: Hakai erases anything, toyed with Super Saiyan God Goku; Whis is above him.
dragonball | 126257 | Jiren | v: Tournament of Power. Strongest mortal of Universe 11, beat Ultra Instinct Goku before it mastered; almost nothing hurt him.
dragonball | 126882 | Zamasu | v: Fused Zamasu / immortal Zamasu. Immortality (survives everything, not toughness), divine Kai magic; outlasted Vegito until he defused. Planner of 'Zero Mortals'.
jjk | 283136 | Takako Uro | v: Culling Game. Thin Ice Breaker manipulates the sky as a surface, Heian-era sorcerer; fought Yuta in the Sendai colony.
demonslayer | 126071 | Tanjiro Kamado | v: final battle (Mark, See-Through World, Sun Breathing). Kept Muzan engaged until dawn, beat Akaza with Giyu, Hinokami Kagura; super sense of smell reads openings.
demonslayer | 129130 | Inosuke Hashibira | v: Infinity Castle. Self-taught Beast Breathing, dislocates joints, moved his organs to survive stabbing; avenged his mother on Doma with Kanao.
demonslayer | 136072 | Mitsuri Kanroji | v: Swordsmith Village (Mark). Muscle density eight times normal, whip-blade Love Breathing; held off Zohakuten.
demonslayer | 139038 | Kanao Tsuyuri | v: Infinity Castle. Flower Breathing, eyes that read everything (Final Form: Equinoctial Vermilion Eye), beheaded Doma with Inosuke.
demonslayer | 136069 | Muichiro Tokito | v: Swordsmith Village / Infinity Castle. Mist Hashira within two months, beat Gyokko alone; Mark and Red Blade against Kokushibo.
demonslayer | 137777 | Obanai Iguro | v: Infinity Castle. Serpent Breathing curving slashes, fought Muzan nearly blind; Snake Hashira.
demonslayer | 137778 | Gyomei Himejima | v: Infinity Castle. Strongest Hashira: flail and axe, pure strength; held Kokushibo and Muzan; Stone Breathing.
demonslayer | 149220 | Yoriichi Tsugikuni | v: Sengoku era. Born with the Mark and See-Through World, created Sun Breathing; nearly killed Muzan in one encounter.
demonslayer | 141918 | Kokushibo | v: Infinity Castle. Moon Breathing + Blood Demon Art crescent blades, Upper Moon One who fought four Demon Slayers at once (Gyomei, Sanemi, Muichiro, Genya).
demonslayer | 137809 | Sabito | v: flashback. Water Breathing mentor-spirit; would have beaten the Hand Demon but his blade broke.
demonslayer | 137776 | Genya Shinazugawa | v: Infinity Castle. Eats demon flesh to borrow their powers (Kokushibo's blades), Nichirin shotgun; no breathing style.
demonslayer | 137806 | Makomo | v: flashback (spirit). Water Breathing student, taught Tanjiro footwork; killed by the Hand Demon.
demonslayer | 165862 | Kaigaku | v: Infinity Castle. Thunder Breathing without the first form + Upper Moon Six blood art; beheaded by Zenitsu.
demonslayer | 171150 | Murata | v: Natagumo / final battle. Ordinary Water Breathing swordsman who survives the whole series.
bleach | 210 | Kisuke Urahara | v: TYBW. Created the Hogyoku and the seal on Aizen, Kannonbiraki Benihime Aratame Bankai (restructures anything, heals); the series' greatest inventor.
bleach | 1086 | Sosuke Aizen | v: Hogyoku-fused (Fake Karakura) / TYBW (sealed). Kyoka Suigetsu perfect hypnosis, Kurohitsugi without incantation; fused with the Hogyoku he survived everything until Mugetsu.
bleach | 64511 | Bambietta Basterbine | v: TYBW. The Explode: anything her reishi bolts touch explodes; beaten by Komamura.
bleach | 74361 | Senjumaru Shutara | v: TYBW. Shatatsu Karagara Shigarami no Tsuji: weaves and controls everything in her domain; Royal Guard who made shihakusho.
bleach | 1893 | Kaien Shiba | v: flashback. Nejibana water trident; Ukitake's lieutenant; possessed by Metastacia. Few feats: conservative.
bleach | 10507 | Baraggan Louisenbairn | v: Fake Karakura. Respira: senescence that ages anything to dust; Espada No. 2; killed by his own Respira after Hachigen sent it back.
bleach | 239946 | Lille Barro | v: TYBW. The X-Axis pierces anything, divine form; killed by Shunsui's Bankai.
aot | 46496 | Erwin Smith | v: Return to Shiganshina. Strategist who staked everything on the suicide charge that let Levi reach Zeke; 13th Commander.
mha | 89223 | Tsuyu Asui | v: Final War. Frog quirk (long tongue, camouflage), calm thinker in crises.
mha | 125934 | Tamaki Amajiki | v: Final War. Manifest: limbs of anything he has eaten (octopus, crab, chicken); beat the Hassaikai trio alone.
mha | 254809 | Star and Stripe | v: Final War. New Order sets rules for anything she touches (two at once); fought Shigaraki in the sky.
mha | 143275 | Edgeshot | v: Final War. Foldabody (thread-thin, fastest hero), stitched Bakugo's heart back.
hxh | 30 | Gon Freecss | v: Chimera Ant arc before the adult transformation (a one-time sacrifice, not his kit). Jajanken, huge aura and potential; beat Genthru with a sacrificial plan. Reckless thinker.
hxh | 3195 | Feitan Portor | v: Chimera Ant/Succession. Pain Packer: Rising Sun burns everything after taking damage; Troupe's torturer.
hxh | 5833 | Shizuku Murasaki | v: Chimera Ant. Blinky vacuum sucks anything non-living; quick learner, forgets fast.
hxh | 59457 | Kikyo Zoldyck | v: Zoldyck estate. Head of the household's mother role, gatling-fan weapon; few feats.
chainsaw | 144594 | Kobeni Higashiyama | v: Part 1. Dodged Katana Man and Reze's assaults with superhuman reflexes when cornered; contract with an unknown devil.
chainsaw | 282872 | Yoru | v: Part 2 (War Devil). Turns anything she feels ownership for into a weapon (aquarium sword, school bus); wants to beat Chainsaw Man.
blackclover | 163782 | Dante Zogratis | v: Spade arc. Body Magic regenerates almost anything (regeneration, not toughness) and Gravity Magic via Lucifero; beaten by Asta and Yami.
jojo | 13085 | Josuke Higashikata | v: Diamond is Unbreakable. Crazy Diamond restores anything (others' wounds, not his own), beat Kira with a homing blood trick.
jojo | 28991 | Okuyasu Nijimura | v: Diamond is Unbreakable. The Hand erases space; not a thinker.
jojo | 27153 | Trish Una | v: Vento Aureo. Spice Girl softens anything; Diavolo's daughter, beat Notorious B.I.G.
jojo | 76658 | Vanilla Ice | v: Stardust Crusaders. Cream swallows everything into the void; killed Avdol and Iggy.
jojo | 130149 | Cioccolata | v: Vento Aureo. Green Day rotting mould kills anything that descends.
rezero | 174098 | Regulus Corneas | v: Arc 5. Lion's Heart freezes time in his body (nothing can hurt him), Sin Archbishop of Greed; beaten by Reinhard and Subaru.
rezero | 137522 | Pandora | v: Witch of Vainglory. Rewrites events (erased her own death), the Witch nothing can touch.
frieren | 246057 | Ubel | v: exam / Imperial arc. Reelseiden cleaving magic cuts anything she can imagine cutting; copied Land's clones; killed a proctor.
gachiakuta | 306966 | Zodyl Typhon | v: Raiders attack. Mishra coat lets him mutate into anything he eats; built the Raiders into a criminal empire; ordered the retreat on his own terms.

## Review within one point of a cutoff or affected by a cap

Series | Character | Score | Final tier | Reason
---|---|---:|---|---
onepiece | Shanks | 85.28 | legendary | cap
onepiece | Roronoa Zoro | 84.92 | legendary | cap
onepiece | Gol D. Roger | 82.55 | legendary | near 83
onepiece | Trafalgar Law | 82.36 | legendary | near 83
onepiece | Nico Robin | 71.9 | epic | cap
onepiece | Sabo | 71.8 | epic | cap
onepiece | Jinbe | 71.33 | epic | cap
onepiece | Sakazuki | 70.88 | epic | cap, near 70
onepiece | Dracule Mihawk | 70.34 | epic | cap, near 70
onepiece | Portgas D. Ace | 69.55 | epic | near 70
onepiece | Boa Hancock | 64.54 | rare | cap
onepiece | Brook | 64.49 | rare | cap
onepiece | Kuzan | 64.28 | rare | cap
onepiece | Isshou | 62.42 | rare | cap
onepiece | Enel | 61.05 | rare | cap
onepiece | Yamato | 60.53 | rare | cap
onepiece | Marco | 60.25 | rare | cap
onepiece | Eustass Kid | 58.89 | rare | cap
onepiece | Tony Tony Chopper | 58.49 | rare | cap
onepiece | Usopp | 47.12 | common | cap
onepiece | Kyros | 45.88 | common | cap
onepiece | Ulti | 45.14 | common | cap
onepiece | Smoker | 44.41 | common | cap
onepiece | Cavendish | 43.73 | common | cap
onepiece | Emporio Ivankov | 43.47 | common | cap
onepiece | Shiryuu | 42.31 | common | cap
onepiece | Perona | 42.22 | common | cap
onepiece | Vergo | 41.68 | common | cap
onepiece | Bartolomeo | 41.28 | common | cap
onepiece | Jewelry Bonney | 41.09 | common | cap
onepiece | Killer | 40.97 | common | cap, near 40
onepiece | Donquixote Rosinante | 40.42 | common | cap, near 40
onepiece | Kaku | 40.31 | common | cap, near 40
onepiece | Gecko Moria | 40.3 | common | cap, near 40
onepiece | Koby | 39.76 | common | near 40
onepiece | Charlotte Cracker | 39.65 | common | near 40
onepiece | Pedro | 39.27 | common | near 40
naruto | Itachi Uchiha | 87.6 | legendary | cap
naruto | Madara Uchiha | 86.5 | legendary | cap
naruto | Minato Namikaze | 83.77 | legendary | cap, near 83
naruto | Orochimaru | 75.56 | epic | cap
naruto | Kaguya Otsutsuki | 75.54 | epic | cap
naruto | Jiraiya | 75.06 | epic | cap
naruto | Might Guy | 74.21 | epic | cap
naruto | Gaara | 72.86 | epic | cap
naruto | Tsunade | 71.99 | epic | cap
naruto | Hashirama Senju | 69.18 | epic | near 70
naruto | Hiruzen Sarutobi | 61.78 | rare | cap
naruto | Killer Bee | 59.83 | rare | cap
naruto | Kabuto Yakushi | 58.12 | rare | cap
naruto | A (Fourth Raikage) | 56.69 | rare | near 57
naruto | Haku | 47.68 | common | cap
naruto | Danzo Shimura | 47.53 | common | cap
naruto | Gamabunta | 46.99 | common | cap
naruto | Temari | 46.23 | common | cap
naruto | Zabuza Momochi | 45.78 | common | cap
naruto | Kushina Uzumaki | 43.5 | common | cap
naruto | Chiyo | 43.06 | common | cap
naruto | Konohamaru Sarutobi | 42.93 | common | cap
naruto | Hidan | 41.39 | common | cap
naruto | Kurenai Yuhi | 41.25 | common | cap
naruto | Darui | 40.65 | common | cap, near 40
naruto | Tayuya | 39.82 | common | near 40
naruto | Shikaku Nara | 39.08 | common | near 40
naruto | Asuma Sarutobi | 39.03 | common | near 40
dragonball | Gohan | 90.21 | legendary | cap
dragonball | Beerus | 85.56 | legendary | cap
dragonball | Frieza | 82.89 | legendary | near 83
dragonball | Goku Black | 75.32 | epic | cap
dragonball | Piccolo | 75.2 | epic | cap
dragonball | Trunks | 74.02 | epic | cap
dragonball | Whis | 74.01 | epic | cap
dragonball | Majin Buu | 72.91 | epic | cap
dragonball | Zamasu | 69.98 | epic | near 70
dragonball | Hit | 69.84 | epic | near 70
dragonball | Master Roshi | 69.25 | epic | near 70
dragonball | Android 17 | 59.63 | rare | cap
dragonball | Zeno | 59.19 | rare | cap
dragonball | Champa | 59.15 | rare | cap
dragonball | Granolah | 58.42 | rare | cap
dragonball | Toppo | 56.86 | rare | near 57
dragonball | Kale | 56.65 | rare | near 57
dragonball | Android 16 | 45.98 | common | cap
dragonball | Captain Ginyu | 43.93 | common | cap
dragonball | Mr. Popo | 43.15 | common | cap
dragonball | Dende | 42.38 | common | cap
dragonball | Dr. Gero | 42.29 | common | cap
dragonball | Shin | 41.64 | common | cap
dragonball | Goten | 41.36 | common | cap
dragonball | Korin | 39.95 | common | near 40
jjk | Satoru Gojo | 90.18 | legendary | cap
jjk | Ryomen Sukuna | 87.34 | legendary | cap
jjk | Toji Fushiguro | 84.58 | legendary | cap
jjk | Maki Zenin | 84.53 | legendary | cap
jjk | Suguru Geto | 78.12 | epic | cap
jjk | Megumi Fushiguro | 73.66 | epic | cap
jjk | Tengen | 60.75 | rare | cap
jjk | Jogo | 60.73 | rare | cap
jjk | Naoya Zenin | 57.43 | rare | cap, near 57
jjk | Nobara Kugisaki | 57.43 | rare | cap, near 57
jjk | Panda | 47.77 | common | cap
jjk | Utahime Iori | 47.25 | common | cap
jjk | Miguel | 46.97 | common | cap
jjk | Shoko Ieiri | 44.17 | common | cap
jjk | Hana Kurusu | 44.13 | common | cap
jjk | Kirara Hoshi | 43.74 | common | cap
jjk | Masamichi Yaga | 43.72 | common | cap
jjk | Reggie Star | 42.33 | common | cap
jjk | Atsuya Kusakabe | 39.41 | common | near 40
demonslayer | Muzan Kibutsuji | 82.22 | legendary | near 83
demonslayer | Muichiro Tokito | 79.27 | epic | cap
demonslayer | Nezuko Kamado | 79.18 | epic | cap
demonslayer | Giyu Tomioka | 77.89 | epic | cap
demonslayer | Tengen Uzui | 75.01 | epic | cap
demonslayer | Shinobu Kocho | 74.26 | epic | cap
demonslayer | Gyomei Himejima | 69.6 | epic | near 70
demonslayer | Kanao Tsuyuri | 69.32 | epic | near 70
demonslayer | Sanemi Shinazugawa | 66.52 | rare | cap
demonslayer | Tamayo | 66.49 | rare | cap
demonslayer | Obanai Iguro | 63.89 | rare | cap
demonslayer | Mitsuri Kanroji | 61.65 | rare | cap
demonslayer | Gyutaro | 57.47 | rare | cap, near 57
demonslayer | Genya Shinazugawa | 57.36 | rare | cap, near 57
demonslayer | Yushiro | 45.43 | common | cap
demonslayer | Kaigaku | 44.84 | common | cap
demonslayer | Shinjuro Rengoku | 44.07 | common | cap
demonslayer | Nakime | 42.78 | common | cap
demonslayer | Makomo | 39.34 | common | near 40
bleach | Kenpachi Zaraki | 86.05 | legendary | cap
bleach | Kisuke Urahara | 84.27 | legendary | cap
bleach | Yhwach | 82.19 | legendary | near 83
bleach | Genryusai Yamamoto | 72.93 | epic | cap
bleach | Shunsui Kyoraku | 72.79 | epic | cap
bleach | Retsu Unohana | 70.8 | epic | cap, near 70
bleach | Isshin Kurosaki | 59.7 | rare | cap
bleach | Gerard Valkyrie | 59.2 | rare | cap
bleach | Senjumaru Shutara | 58.43 | rare | cap
bleach | Szayelaporro Granz | 58.29 | rare | cap
bleach | Sajin Komamura | 58.17 | rare | cap
bleach | Yasutora Sado | 57.7 | rare | cap, near 57
bleach | Yammy Llargo | 47.47 | common | cap
bleach | Lille Barro | 46.5 | common | cap
bleach | Nanao Ise | 46.47 | common | cap
bleach | Nemu Kurotsuchi | 46.27 | common | cap
bleach | Tenjiro Kirinji | 46.13 | common | cap
bleach | Shukuro Tsukishima | 45.3 | common | cap
bleach | Gremmy Thoumeaux | 45.22 | common | cap
bleach | Bazz-B | 45.04 | common | cap
bleach | As Nodt | 43.92 | common | cap
bleach | Shuhei Hisagi | 43.05 | common | cap
bleach | Pernida Parnkgjas | 42.59 | common | cap
bleach | Yachiru Kusajishi | 42.05 | common | cap
bleach | Izuru Kira | 41.71 | common | cap
bleach | Kensei Muguruma | 39.43 | common | near 40
aot | Armin Arlert | 91.34 | legendary | cap
aot | Levi Ackerman | 88.19 | legendary | cap
aot | Ymir Fritz | 77.47 | epic | cap
aot | Annie Leonhart | 76.2 | epic | cap
aot | Erwin Smith | 73.47 | epic | cap
aot | Hange Zoe | 71.53 | epic | cap
aot | Grisha Yeager | 69.31 | epic | near 70
aot | Keith Shadis | 43.35 | common | cap
aot | Theo Magath | 42.85 | common | cap
aot | Connie Springer | 42.82 | common | cap
aot | Rico Brzenska | 42.11 | common | cap
aot | Marcel Galliard | 41.69 | common | cap
aot | Dot Pixis | 41.22 | common | cap
aot | Oluo Bozard | 40.67 | common | cap, near 40
aot | Rod Reiss | 40.02 | common | cap, near 40
mha | Tomura Shigaraki | 85.06 | legendary | cap
mha | Katsuki Bakugo | 83.12 | legendary | cap, near 83
mha | Shota Aizawa | 75.43 | epic | cap
mha | Dabi | 74.85 | epic | cap
mha | Tamaki Amajiki | 59.34 | rare | cap
mha | Ochaco Uraraka | 59.31 | rare | cap
mha | Sir Nighteye | 57.83 | rare | cap, near 57
mha | Edgeshot | 57.23 | rare | cap, near 57
mha | La Brava | 45.95 | common | cap
mha | Muscular | 45.54 | common | cap
mha | Mr. Compress | 45.38 | common | cap
mha | Mt. Lady | 45.3 | common | cap
mha | Tsuyu Asui | 44.99 | common | cap
mha | Nana Shimura | 44.78 | common | cap
mha | Nezu | 42.71 | common | cap
mha | Midnight | 42.54 | common | cap
mha | Inasa Yoarashi | 41.67 | common | cap
mha | Mina Ashido | 41.13 | common | cap
mha | Denki Kaminari | 40.71 | common | cap, near 40
mha | Setsuna Tokage | 40.47 | common | cap, near 40
mha | Tetsutetsu Tetsutetsu | 40.03 | common | cap, near 40
hxh | Meruem | 87.59 | legendary | cap
hxh | Chrollo Lucilfer | 85.86 | legendary | cap
hxh | Gon Freecss | 85.76 | legendary | cap
hxh | Isaac Netero | 85.15 | legendary | cap
hxh | Hisoka Morow | 83.26 | legendary | cap, near 83
hxh | Biscuit Krueger | 77.12 | epic | cap
hxh | Alluka Zoldyck | 75.47 | epic | cap
hxh | Illumi Zoldyck | 74.78 | epic | cap
hxh | Kite | 71.54 | epic | cap
hxh | Knov | 57.48 | epic | near 57
hxh | Nobunaga Hazama | 57.42 | rare | cap, near 57
hxh | Leorio Paradinight | 56.55 | rare | near 57
hxh | Morel Mackernasey | 56.47 | rare | near 57
hxh | Shalnark | 56.22 | rare | near 57
hxh | Kalluto Zoldyck | 45.37 | common | cap
hxh | Franklin Bordeaux | 45.1 | common | cap
hxh | Satotz | 44.16 | common | cap
hxh | Zazan | 41.37 | common | cap
hxh | Cheadle Yorkshire | 41.12 | common | cap
hxh | Senritsu | 41.07 | common | cap
hxh | Hanzo | 40.87 | common | cap, near 40
hxh | Leol | 40.47 | common | cap, near 40
deathnote | Near | 82.1 | legendary | near 83
deathnote | Teru Mikami | 70.43 | legendary | near 70
deathnote | Reiji Namikawa | 57.08 | epic | near 57
deathnote | Halle Lidner | 56.87 | rare | near 57
chainsaw | Pochita | 86.25 | legendary | cap
chainsaw | Reze | 82.44 | legendary | near 83
chainsaw | Nayuta | 72.45 | epic | cap
chainsaw | Gun Devil | 71.87 | epic | cap
chainsaw | Famine Devil | 69.85 | epic | near 70
chainsaw | Power | 69.7 | epic | near 70
chainsaw | Hirofumi Yoshida | 57.78 | epic | near 57
chainsaw | Himeno | 57.08 | rare | cap, near 57
chainsaw | Akane Sawatari | 46.74 | common | cap
chainsaw | Fox Devil | 46.29 | common | cap
chainsaw | Prinz | 44.59 | common | cap
chainsaw | Future Devil | 44.49 | common | cap
chainsaw | Kobeni Higashiyama | 43.04 | common | cap
blackclover | Julius Novachrono | 86.22 | legendary | cap
blackclover | Yami Sukehiro | 85.66 | legendary | cap
blackclover | Lucifero | 72.14 | epic | cap
blackclover | Vanica Zogratis | 70.37 | epic | cap, near 70
blackclover | Patry | 70.22 | epic | cap, near 70
blackclover | Mereoleona Vermillion | 69.12 | epic | near 70
blackclover | Vanessa Enoteca | 60.33 | rare | cap
blackclover | William Vangeance | 60.1 | rare | cap
blackclover | Witch Queen | 59.19 | rare | cap
blackclover | Megicula | 58.31 | rare | cap
blackclover | Lemiel Silvamillion Clover | 56.75 | rare | near 57
blackclover | Fuegoleon Vermillion | 56.64 | rare | near 57
blackclover | Charlotte Roselei | 56.27 | rare | near 57
blackclover | Vetto | 45.08 | common | cap
blackclover | Fana | 44.98 | common | cap
blackclover | Mars | 44.53 | common | cap
blackclover | Leopold Vermillion | 44.09 | common | cap
blackclover | Finral Roulacase | 43.98 | common | cap
blackclover | Grey | 43.28 | common | cap
blackclover | Gordon Agrippa | 41.69 | common | cap
blackclover | Lolopechka | 41.46 | common | cap
blackclover | Moris Libardirt | 40.52 | common | cap, near 40
blackclover | Henry Legolant | 39.92 | common | near 40
jojo | Johnny Joestar | 92.34 | legendary | cap
jojo | Joseph Joestar | 90.45 | legendary | cap
jojo | Josuke Higashikata | 86.64 | legendary | cap
jojo | Dio Brando | 86.6 | legendary | cap
jojo | Jonathan Joestar | 85.28 | legendary | cap
jojo | Gyro Zeppeli | 83.89 | legendary | cap, near 83
jojo | Funny Valentine | 82.69 | legendary | near 83
jojo | Enrico Pucci | 82.68 | epic | cap, near 83
jojo | Yoshikage Kira | 81.15 | epic | cap
jojo | Kars | 81.09 | epic | cap
jojo | Diavolo | 77.89 | epic | cap
jojo | Jean Pierre Polnareff | 76.21 | epic | cap
jojo | Jolyne Cujoh | 74.49 | epic | cap
jojo | Bruno Bucciarati | 73.82 | epic | cap
jojo | Diego Brando | 72.11 | epic | cap
jojo | Caesar Zeppeli | 70.71 | epic | cap, near 70
jojo | Risotto Nero | 60.53 | rare | cap
jojo | Pannacotta Fugo | 59.06 | rare | cap
jojo | Esidisi | 57.96 | rare | cap, near 57
jojo | Okuyasu Nijimura | 56.12 | rare | near 57
jojo | Koichi Hirose | 46.33 | common | cap
jojo | Narancia Ghirga | 46.22 | common | cap
jojo | Leone Abbacchio | 44.44 | common | cap
jojo | Melone | 43.29 | common | cap
jojo | Pet Shop | 43.18 | common | cap
jojo | Foo Fighters | 42.63 | common | cap
jojo | Tonio Trussardi | 42.53 | common | cap
jojo | Ghiaccio | 42.41 | common | cap
jojo | Trish Una | 42.23 | common | cap
jojo | Terence T. D'Arby | 41.84 | common | cap
jojo | Straizo | 40.8 | common | cap, near 40
jojo | Akira Otoishi | 40.45 | common | cap, near 40
jojo | Hot Pants | 39.69 | common | near 40
jojo | Ermes Costello | 39.61 | common | near 40
rezero | Subaru Natsuki | 83.77 | mythical | near 83
rezero | Echidna | 83.35 | legendary | cap, near 83
rezero | Beatrice | 73.49 | epic | cap
rezero | Regulus Corneas | 70.53 | epic | cap, near 70
rezero | Theresia van Astrea | 62.66 | rare | cap
rezero | Sekhmet | 62.42 | rare | cap
rezero | Julius Juukulius | 62.4 | rare | cap
rezero | Aldebaran | 62.32 | rare | cap
rezero | Otto Suwen | 61.18 | rare | cap
rezero | Petelgeuse Romanee-Conti | 61.07 | rare | cap
rezero | Ram | 60.36 | rare | cap
rezero | Carmilla | 48.95 | common | cap
rezero | Minerva | 48.69 | common | cap
rezero | Ferris | 48.15 | common | cap
rezero | Elsa Granhiert | 48.05 | common | cap
rezero | Roy Alphard | 47.22 | common | cap
rezero | Crusch Karsten | 46.84 | common | cap
rezero | Sirius Romanee-Conti | 43.78 | common | cap
rezero | Frederica Baumann | 40.14 | common | cap, near 40
fireforce | Sho Kusakabe | 83 | legendary | cap, near 83
fireforce | Takehisa Hinawa | 70.1 | epic | cap, near 70
fireforce | Akitaru Obi | 69.38 | epic | near 70
fireforce | Inca Kasugatani | 58.86 | rare | cap
fireforce | Nataku Son | 57.94 | rare | cap, near 57
fireforce | Yuichiro Kurono | 56.94 | rare | near 57
fireforce | Ritsu | 46.25 | common | cap
fireforce | Arrow | 45.64 | common | cap
fireforce | Lisa Isaribi | 41.99 | common | cap
fireforce | Hikage | 40.86 | common | cap, near 40
fireforce | Yona | 40.46 | common | cap, near 40
fireforce | Hinata | 40.37 | common | cap, near 40
frieren | Serie | 83.31 | legendary | cap, near 83
frieren | Fern | 83.29 | legendary | cap, near 83
frieren | Eisen | 79.45 | epic | cap
frieren | Himmel | 78.66 | epic | cap
frieren | Macht | 77.79 | epic | cap
frieren | South Hero | 60.65 | rare | cap
frieren | Sein | 59.27 | rare | cap
frieren | Sense | 56.55 | rare | near 57
frieren | Revolte | 46.94 | common | cap
frieren | Linie | 43.84 | common | cap
frieren | Lugner | 42.28 | common | cap
frieren | Laufen | 40.51 | common | cap, near 40
gachiakuta | Enjin | 82.92 | legendary | near 83
gachiakuta | Zodyl Typhon | 72.38 | epic | cap
gachiakuta | Jabber Wonger | 71.48 | epic | cap
gachiakuta | Guita Heavy Fantasia | 41.59 | common | cap
gachiakuta | Momoa Rukel | 41.57 | common | cap
gachiakuta | Noerde Hew Amozo | 39.08 | common | near 40
gachiakuta | Eishia Stilza | 39.02 | common | near 40
windbreaker | Hajime Umemiya | 82.02 | legendary | near 83
windbreaker | Yamato Endo | 59.76 | rare | cap
windbreaker | Akihiko Nirei | 40.05 | rare | near 40
