# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Deep fans of specific anime, TV series and football, Arabic-speaking (Gulf dialect in the copy), who want to prove they know a show better than their friends. They play on phones, iPads, laptops and TV screens: alone to beat their own record, or together in a room or online with a room code (2–5 players).

## Product Purpose
ODDO is a fan quiz where every question has many correct answers and the rarer the answer you give, the more points you get (points = 100 − the share of fans who give that answer). Success is a fan finishing a round feeling recognised for knowing the obscure stuff, and wanting to play again or challenge a friend.

## Positioning
Not "do you know the answer" but "do you know the answer nobody else remembers". The scoring rewards depth over speed or popularity, which is what deep fans want to show off.

## Operating Context
- Seven games today, in three groups: anime (One Piece, Attack on Titan, Hunter × Hunter), series (Game of Thrones, House of the Dragon, Breaking Bad) and football. More content will be added later.
- A round is 9 random questions from the game's bank; typed answers in Arabic or English, small spelling slips accepted, one name per answer.
- Online rooms: the host's browser is the referee (judges answers, keeps the 30 s clock); messages are encrypted and signed.
- Each game speaks its show's language: ranks (e.g. "ملك القراصنة", "هنتر بثلاث نجوم") and a winner's artefact from the show's world (One Piece's WANTED poster with a bounty in Berries, a Hunter license, a royal decree, a case file, a player card).

## Capabilities and Constraints
- Static site, no build step: ES modules over HTTP, GitHub Pages. Plain HTML/CSS/JS.
- Right-to-left Arabic UI; English answer names shown alongside.
- Best score per game saved in localStorage.
- The answer percentages are being replaced by real popularity data (planned, not done yet).

## Brand Commitments
- The per-game winner's artefact is the product's signature and must stay: the user called it the best thing about the site. Example: One Piece's WANTED poster with the player's bounty; Hunter × Hunter's hunter license; each game puts the winner in its show's world.
- Name: ODDO (أودو). The logo: O D D and one O that is not like the others, solid in the game's colour: the rare answer.

## Evidence on Hand
- Question banks with answers and percentages in `js/data/*.js`.
- Show logos and key art in `img/` (official artwork of the shows; fan use).
- No testimonials, player counts or press exist; none may be invented.

## Product Principles
1. Depth is the reward: rare knowledge must feel celebrated, not just counted.
2. Every game lives in its own show's world, down to the result screen.
3. Fast to start, one question at a time, readable from across a room.
4. Fair play online: the host referees, nobody can peek or cheat.
