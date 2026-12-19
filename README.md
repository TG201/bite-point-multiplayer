# Bite Point multiplayer

This version uses a normal WebSocket server. Players can visit the same hosted site from regular browsers, create or join rooms by code, and race together. Up to 8 players can join a room.

The game includes the original manual-driving levels, a garage with seven car styles, and four Grand Prix circuits: Coastal, Neon City, Alpine, and Desert. Circuit races support 1, 3, 5, or 10 laps. It also has a city free-drive mode with steering and reverse, plus Follow, Driver POV, and adjustable Orbit camera views. The garage includes Mercedes-inspired, BMW-inspired, and Tata-inspired designs.

## Run it on your computer

Install Node.js 18 or newer, open a terminal in this folder, then run:

```sh
npm install
npm start
```

Open `http://localhost:3000`. Other people on your Wi-Fi can use your computer's local network address with `:3000`.

## Play with friends over the internet

The server must be deployed on a public Node.js host that supports WebSockets. Upload these three files together:

- `server.js`
- `package.json`
- `Bite Point Multiplayer.html`

Set the host's start command to `npm start`. The site serves the game and its `/ws` multiplayer connection from the same address, so HTTPS hosting automatically uses secure WebSockets. Share the hosted page address with friends. Rooms are temporary and disappear when everyone leaves or the server restarts.

## Notes

- The host chooses a track and starts the race; everyone in the room starts together.
- The room code is six characters. The server limits each room to 8 players.
- Circuit hosts choose the track and lap count before starting. Everyone gets the same countdown.
- The game synchronizes car positions, selected car style, laps, and results. Each browser runs its own driving physics locally.
- Keep all three files in the same folder when running or deploying.
