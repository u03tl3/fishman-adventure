FISHMAN 3D — TWIN TIDES: OPEN ADVENTURE
Two players, ten island areas, v35 weapons and hero powers

WINDOWS: Choose Extract All, open the extracted folder, then open Fishman.exe.
The supplied launcher opens the local game in its own Edge or Chrome window.
This is a portable offline browser-powered game, not a new native engine port.
Alternatively, open Fishman_Twin_Tides.html directly in Edge or Chrome.
The standalone HTML also works on a Mac in Chrome. It needs no server or login.

Two connected Xbox controllers: press a button on each, then Play together.
Use Controllers to check the devices, swap players, or choose Kai, Roxy or Humpty
as P2. The keyboard and translucent on-screen controls stay available.
The controls default to 20% background opacity, including when gamepads connect.
Controllers lets you change opacity or turn the touch controls off.

STAY TOGETHER
Beyond 25 metres, the crew automatically regroups near the player moving ahead.
Both players keep moving. Press RB (P1: T / P2: N) to rejoin sooner, from over
9 metres away. Rejoining checks nearby buildings and hazards, clears a charging
attack and gives the returning hero a short protective shield. Weapons, upgrades
and mission progress stay with each player. The camera follows both heroes.
iPad controls sit above the home indicator and release cleanly when touch is
cancelled or the screen rotates. Both transparent control sets remain on by default.

Action             Xbox                  P1 keys           P2 keys
Move               Left stick            WASD              Arrows
Shoot              X / RT                J or F            K
Jump               A                     Space             L
Dash               B                     Shift             O
Use                Y                     E                 P
Hero skill         LT                    H                 Semicolon
Change weapon      LS / D-pad left/right  G                 ]
Twin Tide          LB                    U                 I
Rejoin partner     RB                    T                 N
Look               Right stick           Q / R             Drag view
Map                View                  M                 M
Pause              Menu                  Esc               Esc
Touch: S is hero skill. W switches weapons. Tap the gear label to see upgrades.

Joy-Con: connect them to the operating system first. A combined pair is one
controller. Separate Joy-Con can control two players when the computer/browser
exposes two devices. Choose Joy-Con L or R for sideways sticks and use Remap to
assign Jump, Dash, Shoot, Use, Skill and Weapon. Mapping and pairing depend on the
OS/driver; physical Xbox/Joy-Con hardware was not available for verification.

EXPLORE AND KEEP THE LEVELS
Sail anywhere from the start. Follow either story, switch missions on the chart,
and revisit islands freely. Rescue Pip, solve the library bells, stop the city
bomb, race the whirlpool, climb the volcano, defend the mill and fight the bosses.
Ten island areas and both story endings are retained from Twin Tides.

V35 GEAR AND POWERS
Five optional champions drop Rapid, Spread, Charge, Homing and Electric weapons.
Find them through Pause > Gear & champions or the purple markers on the chart.
P1 and P2 each collect their own labelled 3D weapon. Collected items disappear;
you keep the weapon and its upgrades. Both players start with Bubble Blaster.
Return to a cleared champion's platform and press Use to replay for upgrades.
Weapons cap at Lv.5. Every five shells upgrade each player's equipped weapon.
Hold and release the Charge Cannon; other weapons fire while held.
Bubble Dome protects nearby friends. Time Flask freezes enemies in a field.
Thunder Roar stuns and pushes enemies. Shell Dash crashes through enemies.
Fishman swims faster and splits every fourth shot; Kai pierces every third shot;
Roxy leaves embers while moving; Humpty can smash enemies during a dash.
Twin Tide remains a separate co-op shield/heal/burst: both press LB when ready.
Hearts are shared by the crew; weapons and skill upgrades are saved per player.

SAVES
This edition copies an existing Twin Tides v2 save in the same browser profile
into its own v3 storage slot. The original slot remains unchanged. For a different
folder or browser, use Pause > Save files in the old copy, then Load a backup in
this one. Old backups are accepted; new backups retain both players' gear.
Avoid private browsing if you want progress to persist. Keep a backup before
moving the game folder. Original v35 2D saves use a different format.

SOURCE AND VALIDATION
The modular source is in the repository's twin-tides directory. Build an offline
HTML with: python twin-tides/tools/build.py --out /absolute/output/path
Tests: node twin-tides/tests/gameplay.cjs
Co-op regression checks: node twin-tides/tests/coop.cjs
Rendered UI/gamepad simulation tests: twin-tides/tests/browser.mjs
The original Twin Tides art, music and sound assets are retained from the user's
supplied game. Three.js and Nunito licences remain embedded in the HTML.
