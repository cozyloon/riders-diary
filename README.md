# Riders' Diary

A motorcycle road trip in the Sri Lankan hill country, for phone and desktop browsers. Every model, texture and sound is made in code. This is stage 3 of 8: one motorcycle, its physics, two views, working mirrors, exhaust backfire, one road, and a lobby for two riders. There is no map, fuel or money yet.

## Run it

It is a static site with no build step, but it needs a web server because it uses ES modules:

    npx serve .

Then open the address it prints. Run the tests with `npm test` (Node 20 or newer).

## Controls

| Action | Keyboard | Phone |
| --- | --- | --- |
| Key, start, kill switch | I, Enter, K | Key, Start, Kill |
| Throttle | W or Up | Slide up the throttle pad |
| Brakes: both, front, rear | S or Down, F, Space | Front brake, Rear brake |
| Steer | A and D, or Left and Right | Slide the steering pad |
| Gear down and up, clutch | Q and E, Shift | − and +, Clutch |
| Wheelie, stoppie | Hold J, hold N | Hold Wheelie or Stoppie |
| Headlight, indicators, horn | L, Z and X, H | Icons at the top |
| Switch view | V | Eye icon |
| Aim a mirror | Drag it with the mouse | Drag it with a finger |
| Back to the road, pause | R, P | Pause menu |

Hold the brake when stopped to walk the bike backwards. Settings has automatic, manual and manual-with-clutch gearboxes, and three levels of riding help. Riding help never steers; Automatic steering is a separate setting and is off at first. The rider revs the engine and makes the silencer bang when left standing in neutral for a few seconds; Rev when stopped turns that off. It can also keep the mirrors on screen, and reduce or turn off backfire flashes and volume. Double-tap a mirror to put it back.

## Riding with a friend

Choose Ride with friends, create a lobby and send the six-character code or the invite link. Everyone picks a rider and presses Ready, then the host starts. Friends can also join after the start, and begin next to the others. If somebody loses the connection their place is kept for 90 seconds; after a reload, Ride with friends offers to rejoin. If the host leaves, the next rider becomes host.

It uses Supabase Realtime broadcast and presence with the publishable key in `js/config.js`. No tables or sign-in are needed yet. Channels must allow public access (Realtime settings), which is the default. Anyone who has a code can join that lobby. A bike sends about 4 to 7 messages a second while moving and under one when standing.

## Where things are

- `js/physics.js`: the motorcycle, 60 steps a second, with no graphics code, so the tests run the same file
- `js/bikes.js`: the numbers for each bike
- `js/world.js`, `course.js`, `route.js`, `sites.js`: ground, obstacles and the road
- `js/motorcycle.js`, `rider.js`, `people.js`: the models and the rider's pose
- `js/cockpit.js`, `mirrors.js`: first-person view and mirrors
- `js/revs.js`: the rider playing with the throttle at a standstill
- `js/backfire.js`, `flame.js`, `pop.js`: when the exhaust pops, how it looks and how it sounds
- `js/room.js`, `net.js`: lobby rules and the Realtime connection
- `js/wire.js`: what bikes send each other, and the prediction that keeps friends moving smoothly
- `js/friends.js`, `lobby.js`, `looks.js`: friends in the world, the lobby screens, and what a rider can wear
- `js/tunnel.js`: the road tunnel
- `js/engine-worklet.js`, `audio.js`: sound
- `js/quality.js`, `post.js`: graphics levels and picture effects

Address options for testing: `?q=low|medium|high`, `?bot=1` (rides by itself), `?debug`.
