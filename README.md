# Bite Point multiplayer

This version uses a normal WebSocket server, so friends can visit the same hosted site in regular browsers, create or join a four-letter room code, and race together. Up to 8 players can join a room. It does not depend on a shared Claude session.

The game includes 23 manual-driving levels, 14 selectable car styles, traffic, and four Grand Prix circuits: Harbour Oval, Hill Circuit, Night Ring, and Snow Loop. Circuit races support 1, 2, 3, or 5 laps.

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
- The room code is four letters. The server limits each room to 8 players.
- Circuit hosts choose the track and lap count before starting. Everyone gets the same countdown.
- The game synchronizes car positions, selected car style, laps, and results. Each browser runs its own driving physics locally.
- Keep all three files in the same folder when running or deploying.
