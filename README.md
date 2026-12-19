# Robotverkstan

[Spela Robotverkstan](https://yasamin-e84.github.io/robotverkstan/)

Bygg en robot i 3D och ta med den på äventyr. Spelet är på svenska och fungerar med fingret, musen eller piltangenterna.

## I verkstan

Välj huvud, kropp, armar, ben och glasögon. Ta bort bocken vid **Hela roboten** om du vill måla en del i taget. Glasögonen har en egen färg. Spara upp till tre robotar i garaget.

Tryck på **Dansa** för att se en ny dans. Roboten kan sex danser och blandar ordningen varje gång den har dansat alla sex.

## Lekpark

Tryck på planen eller håll in en pil för att köra. Prova att göra mål, välta klossar eller få alla 44 brickorna på dominobanan att falla. Dra snabbt i en leksak och släpp för att kasta den. Robotar med hjul kör lite snabbare.

- **Hoppa** låter dig hoppa över saker. Med **Magnet** kan du dra till dig saker och med **Skjut** kan du skicka iväg dem igen.
- Tryck på de fyra rutorna för att välja lekplats. På **Tom plan** kan du börja bygga direkt.
- Välj **Bygg** och lägg ut bollar, klossar och dominobrickor. Tryck på en kloss för att stapla en till ovanpå. Välj **Ta bort** och tryck på en sak för att ta bort den.
- Tryck på **Kör** när du har byggt klart. Din senaste bana sparas som **Min bana** i webbläsaren. **Återställ** ställer tillbaka sakerna så att du kan prova igen.

## Hjälp djur

Hitta maten på bilden och gå fram till djuret. Visa sedan vägen till det röda huset. Tryck direkt i gräset eller använd pilarna. Alla djur som du hjälper kan vara med på en **Dansfest**. Under **Välj djur** kan du hälsa på dem igen.

## Stjärnjakt

Samla stjärnor på 20 banor. Den blå knappen höjer bron. Runda och fyrkantiga nycklar öppnar lås med samma form. Tryck på **Tips** för att få hjälp med nästa steg.

Vill du programmera roboten? Välj **Koda**, tryck på upp till åtta pilar och välj **Kör**. På den första banan kan du prova tre pilar åt höger. Välj **Styr** för att köra själv igen.

## Inställningar

Ljudet är av från början. Tryck på kugghjulet för att pausa spelet och välja **Mindre rörelse**. Spelet har ingen tidsgräns. Robotar, hjälpta djur, avklarade banor och inställningar sparas i webbläsaren på enheten när lokal lagring är tillgänglig. De följer inte med till en annan enhet eller webbadress.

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
- `park.js` runs the playground physics, throwing, magnet and goal detection.
- `rescue.js` builds the meadow, animals and rescue missions.
- `dance.js` controls choreography and music selection.
- `game.js` handles input, rendering, audio and local saves.
- `page.html`, `icons.js`, `game.css` and `sky.svg` define the interface.

Publish the root directory of the main branch using GitHub Pages. The game needs only `index.html`. Dependency notices for Three.js, cannon-es, Lucide, Fredoka and Nunito are included in that file.

