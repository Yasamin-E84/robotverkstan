# Robotverkstan

[Spela Robotverkstan](https://yasamin-e84.github.io/robotverkstan/)

Bygg en robot i 3D och ta med den på äventyr. Spelet är på svenska och fungerar med fingret, musen eller piltangenterna.

## I verkstan

Välj huvud, kropp, armar, ben och glasögon. Ta bort bocken vid **Hela roboten** om du vill måla en del i taget. Glasögonen har en egen färg. Spara upp till tre robotar i garaget.

Tryck på **Dansa** för att se en ny dans. Roboten kan sex danser och blandar ordningen varje gång den har dansat alla sex.

## Robotrally

Se vägen genom robotens ögon. Välj **Skogsruset**, **Isracet**, **Ökenrallyt** eller **Godisgalaxen**. Roboten gasar själv. Styr med pilarna eller svep i sidled. Tryck på **Hoppa** eller svep uppåt. Kör över orange ramper, samla stjärnor och ta de turkosa fartpilarna. **Turbo** laddas upp igen efter fem sekunder. På tangentbordet fungerar vänsterpil, högerpil, mellanslag och Skift.

### Kör med kompisar

1. Välj **Rally → Skapa rum** och välj en bana.
2. Ge bara koden till de kompisar som ska spela. Alla med koden kan gå med före start.
3. Kompisarna öppnar samma länk på sina egna enheter, väljer **Rally → Gå med** och skriver koden.
4. När alla är med trycker den som skapade rummet på **Starta loppet**. Efter målgång kan ni köra igen.

Ni kan vara 2–4 spelare. Ha spelet öppet under loppet. Det finns inga namn, ingen chatt och ingen offentlig lista med rum. Spelet skickar rumskoden, robotens utseende och tävlingsdata via Cloudflare när du spelar med kompisar. Resultaten avgörs i den ordning målgångarna når servern. Vid avbrott kan ni skapa ett nytt rum. Att köra själv mot två robotar fungerar även utan internet om spelet är nedladdat.

## Lekpark

Tryck på planen eller håll in en pil för att köra. Prova att göra mål, välta klossar eller få alla 44 brickorna på dominobanan att falla. Dra snabbt i en leksak och släpp för att kasta den. Robotar med hjul kör lite snabbare.

- **Hoppa** låter dig hoppa över saker. Med **Magnet** kan du dra till dig saker och med **Puff** kan du skicka iväg dem igen.
- **Skjut** hämtar en boll och skjuter den mot mål. Tryck på **Lyft** för att hämta närmaste sak. Håll fingret på en boll, kloss eller dominobricka för att välja den direkt. Tryck där du vill ställa den, även medan roboten är på väg. Du kan också köra med pilarna och trycka på **Släpp**.
- Tryck på de fyra rutorna för att välja lekplats. På **Tom plan** kan du börja bygga direkt.
- Välj **Bygg** och lägg ut bollar, klossar och dominobrickor. Roboten hämtar en sak i taget från den turkosa plattan. Tryck på flera platser i följd för att bygga en rad. Tryck på en kloss för att stapla en till ovanpå. Välj **Ta bort** och tryck på en sak för att ta bort den.
- Tryck på **Kör** när du har byggt klart. Din senaste bana sparas som **Min bana** i webbläsaren. **Återställ** ställer tillbaka sakerna så att du kan prova igen.

## Hjälp djur

Hitta maten på bilden och gå fram till djuret. Visa sedan vägen till det röda huset. Tryck direkt i gräset eller använd pilarna. Alla djur som du hjälper kan vara med på en **Dansfest**. Under **Välj djur** kan du hälsa på dem igen.

## Stjärnjakt

Samla stjärnor på 20 banor. Den blå knappen höjer bron. Runda och fyrkantiga nycklar öppnar lås med samma form. Tryck på **Tips** för att få hjälp med nästa steg.

Vill du programmera roboten? Välj **Koda**, tryck på upp till åtta pilar och välj **Kör**. På den första banan kan du prova tre pilar åt höger. Välj **Styr** för att köra själv igen.

## Inställningar

Ljudet är av från början. Tryck på högtalaren för att höra bland annat hopp, mål, krockar och turbo. Tryck på kugghjulet för att pausa spelet och välja **Mindre rörelse**. Lopp med kompisar fortsätter för alla samtidigt. Robotar, hjälpta djur, avklarade banor och inställningar sparas i webbläsaren på enheten när lokal lagring är tillgänglig. De följer inte med till en annan enhet eller webbadress.

## Run or edit the game

Open `index.html` in a modern browser with WebGL 2. The game bundles its models, artwork, scripts and fonts. It has no analytics, ads or sign-in. No installation is required to play.

For development, run the following commands with Node.js and npm installed. The build replaces the root `index.html`.

```sh
cd source
npm ci
npm run build
```

- `models.js` builds the robot, glasses and workshop in Three.js.
- `board.js` defines the star courses and movement rules.
- `race.js` draws the four tracks and simulates each race.
- `park.js` runs the playground physics, throwing, magnet and goal detection.
- `rescue.js` builds the meadow, animals and rescue missions.
- `dance.js` controls choreography and music selection.
- `game.js` handles input, rendering, audio and local saves.
- `page.html`, `icons.js`, `game.css` and `sky.svg` define the interface.

Publish the root directory of the main branch using GitHub Pages. Solo play needs only `index.html`. The optional live race relay is in `relay/room.js`. The production game connects to a deployed Cloudflare Worker with one Durable Object per room. It uses WebSocket attachments without a persistent player database. For a separate deployment, change the Worker name in `relay/deploy.jsonc`, set the allowed site origin in `relay/room.js`, deploy from the relay directory with `wrangler deploy -c deploy.jsonc`, then update the WebSocket address in `source/game.js` and rebuild. Dependency notices for Three.js, cannon-es, Lucide, Fredoka and Nunito are included in that file.

