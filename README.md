# Multiplayer Sandbox

## in-dev v1.8.7

Clean multiplayer foundation. Removed trees, personal gardens, aura rendering, RNG rolls, inventory, crafting, gloves, luck, leaderboard and day/night mechanics, along with their unused source modules.

Remaining features:

- Flat green stud-textured map.
- Grey six-part R6-style characters, no faces or clothes.
- Camera-relative WASD / arrow-key movement, Space jump, no double jump.
- Head-focused camera, held right mouse orbit, smooth wheel zoom.
- Shift shoulder lock; Escape / blur releases pointer lock.
- Nickname-only login; white nicknames above characters, no role badges, rolls or aura labels.
- Multiplayer movement, jump and limb-pose synchronization with interpolation.
- Existing app-id `arena-coin-clicker`, `/version` updater and launchers retained.

Removed progression is neither loaded nor updated. Existing legacy browser storage is inert; nickname and resumable session remain in use. This is nickname-based presence, not authenticated accounts.

## Run

- Windows: launch `START.bat` (uses `server.ps1` and portable Node.js).
- Existing Node.js: `node server.js`, default port 3000; `PORT` may override.
- Join the same server URL from multiple browsers to play together.
- `/health` reports server health and current presence.

## Build

`node src/build.cjs` requires esbuild and Three.js, resolves optional dependencies from `NODE_PATH`, and creates the standalone `index.html` with no runtime CDN dependencies.

Core files: `src/sandbox.js` (world, character, controls), `src/multiplayer.js` (presence and remote characters), `src/game-cursor.js`, `src/page.html`, `server.js`.

Validation for this release: Node syntax check and production bundle build; two-browser login/remote nickname, keyboard movement and jumping, absence of removed systems and UI. The existing camera / Shift Lock control implementation is retained. Windows launch was not tested in this environment.

## v1.8.8

Fix RMB orbit cursor: preserve its screen position while pointer lock captures relative camera motion. Center crosshair only in Shift Lock, with immediate state-change notification.

## v1.8.9

Responsive movement: fixed 120 Hz simulation, immediate facing/stride response and no animation drift after release. Tighter jump (gravity 28, impulse 7.4, near-original height), horizontal avatar capsule separation. Remote avatars retain snapshot interpolation but remove extra position/yaw/limb damping; interpolation delay 75ms instead of 140ms, sync interval approximately 60ms. Camera zoom/Shift Lock and RMB cursor behavior retained. This is a kinematic character controller, not a full rigid-body engine.

## v1.9.0

Restore smooth visual facing, walk/jump blending and limb poses; mild remote movement interpolation smoothing. Retain fixed 120 Hz controller, precise input/stop, gravity 28 / jump impulse 7.4, avatar separation and reduced network buffering. Visual damping does not add horizontal movement drift.

## v1.9.1

Left-click punch animation: alternating arms, wind-up, forward strike and smooth recovery, 0.44 second no-overlap cooldown. Works while walking/jumping, uses existing replicated limb poses so remote players see it. Canvas-only input, no attack on login/UI clicks. Cosmetic only: no damage or knockback.

## v1.9.2

Full upper-body R6 punch: 0.2s anticipation with torso/shoulder coil, 85ms strike, guarded offhand, counter-rotating head, slight stance and smooth follow-through/recovery; alternate arms, 0.64s cycle. Camera anchor/root position never animated. Locomotion and punch layers replicated separately (bounded age, arm, sequence), same analytic pose locally/remotely. No damage or knockback.

## v1.9.3

Punch cycle/cooldown reduced from 0.64s to 0.44s, uniformly retimed to preserve anticipation and recovery. Arms light grey #c9c9c9, legs dark grey #686868; torso and head retain #a6a6a6. Remote avatars share matching part materials.

## v1.9.4

Hold LMB to repeat punches; release/blur/cancel/hidden tab stops repeating. Server validates punch sequence and cooldown (410ms minimum), close frontal target (1.75 units, facing cone and vertical tolerance), then issues authoritative 1.6s knockback/ragdoll descriptor. Victim sync cannot override flight. Local and remote characters render joint-constrained Verlet skeletons with gravity, floor contact and loose limbs; recover to walking afterwards. No HP damage. Existing movement remains client-owned, so this is not a fully cheat-proof combat system.

## v1.9.5

Replace point-mass visual ragdoll with Cannon ES rigid bodies: box torso/limbs, spherical head, physical self-collision (including connected parts), floor contact/friction and cone/twist-limited shoulders/hips/neck. Fixed 240 Hz ragdoll solver with 32 iterations and late-hit catch-up. Existing server hit validation and recovery unchanged. Physics bundled offline, no runtime CDN.

## v1.9.6

Ragdoll arms loosened: broader shoulder cone/twist limits, lower angular damping, independent asymmetric initial angular/linear impulses seeded per hit, no premature arm sleeping. Solid-body self-collisions and hip/neck limits retained.

## v1.9.7

Ragdoll legs loosened: more hip swing/twist freedom, slight joint clearance, reduced leg angular damping, independent left/right impulses and no premature leg sleeping. Arms and self/floor collision retained.

## v1.9.8

Reliable combat requests: punch start sent immediately via authenticated /api/multiplayer/punch, independent from movement sync throttling, with sync fallback and shared sequence/cooldown deduplication. Accepted attack timers no longer canceled by reordered pose packets. Close frontal reach adjusted to 1.95. Server advertises combatVersion=2; visible warning if combat backend is outdated or requests fail. Ragdoll physics unchanged.

## v1.9.9

Stable ragdoll recovery: 320ms monotonic pose blend from final physical pose to canonical stance, root/yaw fixed through recovery, matching server control lock. Old remote interpolation history flushed once when recovery finishes. Camera anchor height stays consistent before/during/after ragdoll; locomotion blend reset during incapacitation. No instant mesh reset or replay of pre-ragdoll snapshots.

## v2.0.0

Health UI: compact green bar above every nickname (including local avatar), bottom-centered local HEALTH HUD with numeric 100 / 100 and accessible progress semantics. Redraw nameplates only when health changes. Server exposes hp/maxHp; currently fixed at 100, no damage/death rules introduced.

## v2.0.1

Smaller overhead health bars below nicknames. One shared server-controlled R6 zombie, green palette, pursues nearby players at 2.3 units/s, stops before attacks (320ms stationary preparation plus 180ms punch contact windup = 500ms), alternates punches, obeys range/facing validation, can knock back and be knocked into full ragdoll. Recovers normally and waits before attacking again. HP remains display-only. NPC excluded from player count.

## v2.0.2

Server-authoritative damage per accepted contact: player to zombie 5–10 inclusive, zombie to player 3–6 inclusive (crypto.randomInt). HP stored on entity, never accepted from client pose; HUD/nameplates reflect replicated hp. PvP damage remains unchanged (zero). At zero HP ragdoll lasts 3s then 320ms recovery; revive at same position with 100 HP. No hits while down/recovering.

## v2.0.3

Two shared zombies (no automatic replacements; corpses retained). Dead zombie hides name/HP, stays in physical fallen pose, stops AI and cannot be hit. After 60 seconds fades to black over 5 seconds. Player airborne hit captured at accepted punch start; successful contact on player or zombie creates replicated expanding white ring and stronger upward arc (vy 11, horizontal 7). Existing damage ranges unchanged.

## v2.0.4

Aerial hits double existing damage (player to zombie 10–20, ground still 5–10; PvP damage remains zero), stronger horizontal launch 17 vs 7 and vertical 12.5 vs 11. Shared physical tumbling impulse on all body parts with lower torso spin damping. Improved white impact VFX: two expanding rings, soft radial flash and twelve fading streaks, no camera shake.

## v2.0.5

Replenish zombies after 5s death delay, capped at two living NPCs, keeping all corpses and delayed blackening. Unique IDs per spawn. Aerial ragdoll starts with coherent whole-body angular velocity plus tangential linear velocities about body COM, preventing joints canceling spin; lower airborne linear damping preserves launch.

## v2.0.6

Align horizontal rigidbody center of mass to authoritative knockback root every visual physics update. All bodies receive the same translation; relative limb physics, self-collision and spin remain intact. Removes large visual landing vs recovery endpoint discrepancy from independently damped rigidbody travel. Settled corpse translation freezes with physics.

## v2.0.7

Aerial ragdolls brake angular and horizontal rigidbody velocity when torso/head contacts ground at low vertical speed. Applied every 240Hz step, including late snapshot catchup. Airborne tumbling retained; ground angular damping raised to prevent spinning in place after landing.

## v2.0.8

Double aerial hit horizontal launch from 17 to 34 units/s; analytic horizontal travel doubles (unless map boundary clamps). Height, spin, damage and normal punches unchanged. Server-side change.

## v2.0.9

Zombie hits emit deterministic red droplet bursts, larger on lethal hits. Server chooses one arm/leg/head to sever at zero HP. Ragdoll omits that joint and gives loose part separate velocity/spin; loose part excluded from root COM correction, retained with corpse. Player visuals unchanged.

## v2.1.0

Fivefold zombie blood bursts (70 / 210 lethal), droplets leave persistent instanced floor stains (2000 circular buffer, oldest replaced). Severed torso socket drips for 20 seconds following live torso transform; 900 airborne droplet cap. Visual client-only change; stains last for page session, not persisted to server/disk.

## v2.1.1

Fix punches after hot reload/session resume: local punch counter advances from max(local, authoritative selfState.punchId), not zero. Server deduplication remains intact, no restart needed.

## v2.1.2

Reduce normal hit blood to 10 droplets (from 70). Sever wound flow increased to 8 droplets per 50ms (from 3 per 85ms), 20-second duration and persistent floor stains retained. Lethal burst remains 210. Client-only.

## v2.1.3

Dead zombies removed at death+80s: 60s wait, 5s fade to black, 15s fully black. Server deletes expired corpse entries; clients also hide expired corpses with older backends, including after page refresh. Living zombie refill unchanged. Floor stains unchanged.

## v2.1.4

Allow validated punches against living ragdolled/recovering targets. Each hit applies normal damage rules, renewed knockback and ragdoll timer. Dead/zero-health targets excluded. Active non-severing re-hits preserve existing physical pose rather than resetting upright.

## v2.1.5

Airborne strong punches can reach airborne ragdolls: horizontal range 3.2 and vertical tolerance 4.5 (ground unchanged 1.95 / 1.25). Facing, cooldown, alive-target validation, doubled aerial damage and renewed launch retained.

## v2.1.6

Airborne RMB kick: distinct right-leg windup/extension and balancing arms, replicated as punchArm=2; shares attack cooldown, strong aerial damage/reach/launch. Ground RMB orbit unchanged, air RMB does not request camera pointer lock. Kick impact uses cyan crescent arcs vs white full punch rings.

## v2.1.7

Cyan fading flight trail behind kick-launched players and zombies, following torso world position including local victim. Samples every 22ms, fades over 550ms, emits up to 1.4s. Kick-only, skips large discontinuities, bounded segment count and material disposal. Client-only.

## v2.1.8

Move airborne kick to physical KeyF (works with Russian keyboard layout). Ignore key repeats and text input. Restore RMB camera orbit in air and on ground. Client-only.

## v2.1.9

110ms monochrome high-contrast impact frame on lethal aerial hit (including kick), limited to viewers within 24 units. One trigger per hit, no camera shake or repeating flash; skips old events/hidden tab, reduced contrast for prefers-reduced-motion. UI unaffected. Client-only.

## v2.2.0

Replace thin kick trail with full-size cyan translucent R6 afterimages. Capture six meshes in world space every 65ms, preserving exact limb poses and tumbling orientation; fade over 480ms. Shared source geometry, per-ghost material disposed, 80-ghost cap. Client-only.

## v2.2.2

Remove held-Space airborne head grab/throw. Restore regular airborne LMB punches, keep F kick and full-body cyan afterimages.

## v2.2.3

Aerial LMB punch impact and full-body afterimage trail now red; F kick remains cyan. Add one empty bottom-centered slot marked 1, with health HUD above it. Visual-only, no server changes.

## v2.2.4

Clean bottom health bar without HEALTH label/panel, centered current/max text inside. All nameplates include current/max health within taller bar, damped fill and trailing damage layer; texture redraws only when rounded display state changes. Client-only.

## v2.2.5

White damage trails overhead and local HUD. Server power: ground-hit kill gives one stack (cap 5), next successful aerial hit/kick consumes all, +25% damage/horizontal knockback per stack, vertical lift scales sqrt(boost). Misses keep charge, player revive resets it. Replicated power renders gold/white hand particles with intensity per stack.

## v2.2.6

Charge gained per successful ground punch instead of kills; aerial consumption/cap unchanged. Hand particles computed in arm-local space and transformed by full mesh world matrix after pose/physics updates, follow all rotations. Depth-test disabled and render order raised for overlay effect.

## v2.2.7

One power stack per five successful ground hits, capped at 25 hits/5 stacks. Hand particle density increases each hit (12+7*hits per arm), 8192 particle buffer. Aerial contact consumes all hit progress. Trail/impact nearly invisible white at zero stacks, progressively stronger red/cyan with stacks.

## v2.2.8

Eight flame aura stages per 5 ground hits up to 40: white/green arms, blue/cyan arms+torso, purple/red arms+torso+legs, black-red/black full body. Local-space rising tapered flame geometry replaces orbiting points; depth testing prevents through-body overlay. Normal blending supports black flames. Narrow 0–40 power bar above health. Power stacks now cap at eight, aerial consumption unchanged; VFX opacity clamped.

## v2.2.9

Aura density grows every hit (22+4*hits per active body part), mixed flames, elongated sparks, diamond shards and four-point stars with local flicker/twist. Four instanced pools, bounded at 12000 visible particles. Stage colors and body coverage unchanged. Client-only.

## v2.3.0

Charged aerial damage interpolates from normal aerial damage to exactly 100 at eight stacks (zombie damage); PvP zero damage unchanged. Normal ground attacks unchanged. Aura shader clips each particle to owning body-part local bounds using per-instance inverse limb matrix, preserving part-relative motion and depth occlusion.

## v2.3.1

Aura renders as overlay (depth test off, render order 100), retains owner-local bounds clipping. Particle size reduced from .33 to .15 base; density increased to 60+12*hits per active part. Four 8192-instance pools, 28000 visible cap. Client-only.

## v2.3.2

Aura particle origins distributed throughout each owning body-part volume, no longer on four surface planes. Overlay rendering and local-bounds clipping retained, with rising local motion. Client-only.

## v2.3.3

Aura emits from one compact source on each enabled body part into a rising widening plume, extending past silhouettes. Remove local box clipping. Per-instance fade-in/out shader, tapered lifetime size, curved flicker, retained stage coverage/color and pose-relative transforms. Client-only.

## v2.3.4

Aura emits across each active part lower face rather than one compact point. Wide base matches part width/depth, rises with soft lateral spread. Other stage and fade behavior unchanged. Client-only.

## v2.3.5

Accelerating per-hit aura density 80+16*h+floor(1.15*h*h) per enabled part, from 97 to 2560 particles. Maximum stage full-body coverage ~15360 particles per avatar, increased stage size overlap. Four 16384-instance pools, 60000 total safety limit. Client-only.

## v2.3.6

Aura CPU updates capped ~30Hz, removed unused inverse-matrix attributes/writes, GPU uploads limited to active instance ranges. Full-charge trail uses high-intensity additive color. Lethal full-charge zombie hits detach all five joints, independent limb impulses and no detached-part COM correction.

## v2.3.7

Shared knockback trajectory now has low aerial drag .25 until analytic ground contact, then ground drag 4 with continuous horizontal velocity. Normal hit air drag stays 2. Aerial ragdoll duration at least flight time +650ms, recovery +320ms; map bounds retained. Fixes premature horizontal flight stall from global drag 2.

## v2.3.8

Player nameplates show kill : players/zombies above nickname; player count blue, zombie count green. Server awards once on lethal contact, session-scoped counts replicated, survive player revive/page resume but not server reset. PvP damage rules unchanged (currently zero). No kill labels on NPCs.

## v2.3.9

10 living zombies. Unengaged zombies wander at .8 units/s, biased toward nearest active player; pursuit retains 22-unit detection. Cluster supervisor reloads worker on server.js change with memory snapshot/restore of sessions, NPCs and serial. Fast updater fetches matched page/backend revision and validates server syntax. Launcher avoids force-killing supervised backend. One-time installation/restart required; Windows launcher changes not tested on Windows.

## v2.4.0

Standing living zombies separate server-side (iterative .82-unit capsules), avoid players. Purple stage (21+ hit progress) aerial contact emits radius-6 spherical AoE around victim: same rolled damage and launch to each target once, no self-hit, single charge spend. Replicated expanding ground wave.

## v2.4.1

Server impact-speed fall damage for players and zombies: safe <=10 units/s, floor(2*(speed-10)) capped at 100. Ragdoll landing uses analytic vertical + residual horizontal speed and one-shot marker, including powered launches. Ordinary player falls estimate vertical landing speed from sync history; normal jump safe. Lethal fall applies NPC corpse/player revival, credits launch attacker once.

## v2.4.2

New page release resets server world: sessions/counters/health/charge, NPC corpses and serial, 10 fresh zombies. Supervisor restores snapshots only when both page version and running backend hash match; code/page updates start fresh, same-version crashes can recover. Individual browser refresh does not reset world.

## v2.4.3

Landing VFX on ragdoll ground impact: chunky dirt/grass debris with ballistic trajectories, expanding soft dust sprites, intensity scaled by impact speed. Matches analytic landing time/location, once per hit, no stale snapshot bursts, max 420 particles and disposable dust materials. Shared debris geometry/materials. Client-only.

## v2.4.4

Richer landings: 44 debris chunks +32 dust puffs, debris settles and stops moving/rotating at ground, stays up to 22s with final 2.2s shrink. Dust larger/denser, 3.2s lifetime. 1400-particle safety cap, shared geometry/materials.

## v2.4.5

Fix blood particle ReferenceError (moveTime was scoped only to debris simulation) interrupting multiplayer update and player movement each frame. Blood uses its own elapsed time again. Client-only hotfix.

## v2.4.6

Every ragdoll landing emits debris and dust, no minimum speed cutoff. Counts scale with impact speed: 10+floor(1.25*speed) chunks (cap120), 6+floor(.8*speed) dust (cap80). Size/throw intensity also scales; 1800 active safety cap. Existing settled debris lifetime retained. Client-only.

## v2.4.7

Batched low-poly mountain rim and physical rock boundary. Ragdoll terrain contact events drive repeated debris bursts with 180ms cooldown, including rebounds. Rock impacts produce 3.5x chunk size, 1.8x dust size and more dust. Boundary trajectory reflects consistently on server/client. Floor restitution .24 enables physical rebounds.

## v2.4.8

Replace cone mountains and plain wall with instanced stepped 8-unit voxel mountains. Shared deterministic column definitions for visuals and physical colliders. Raise minimum landing VFX intensity .3 to .8 and minimum debris/dust counts, keeping impact scaling.

## v2.4.9

Rebalance landings toward visible earth chunks: 80+2*speed debris capped at 220, larger .2–.5 base chunks. Dust reduced to 5+.18*speed capped16 (rock 10+.35*speed capped30), smaller and more transparent so debris stays visible.

## v2.5.0

Fix overlarge minimum debris burst. Nonlinear impact scaling: force=clamp((speed-2)/28), debris 4+floor(force²*100+max(0,speed-30)), cap180. Small contacts only a few chunks/one dust puff, large impacts retain large bursts. Minimum size intensity lowered .8 to .4.

## v2.5.1

Terrain impact VFX combine contact speed, accumulated horizontal root travel and launch speed. Carry contribution ramps over first 12 units and decays on repeated contacts. Higher debris cap240 and size intensity3.5 for long powerful throws; weak short falls retain small bursts. Client-only.

## v2.5.2

Reduce strong landing debris count by roughly half (cap100). Debris gravity 9 vs18 for slower descent, slower spin. Fix jitter from rotation based on changing particle array index: persistent random spin seed instead. Batch debris in one instanced mesh with per-instance colors, active upload ranges; no per-chunk draw call. Dust unchanged.

## v2.5.3

Remove purple-stage area damage/knockback. All punches and kicks affect exactly one validated target regardless of charge; nearby entities remain untouched. Charged damage, single-target launch, auras and trails unchanged. Reduces simultaneous ragdoll/VFX load.

## v2.5.4

Cubic mountain perimeter level at 24 units, no stepped rows. Front edge moved to89.6 to match terrain colliders. Detect authoritative boundary reflection as rock impact as well as physical contacts, avoiding missed debris when reflected root turns before limb contact; 180ms wall VFX dedupe. Client-only.

## v2.5.5

Zombies spawn at random map coordinates with spacing attempts and player clearance. Unbiased random wandering, boundary steering inward. Player detection requires forward 120-degree cone, 22-unit reach and vertical tolerance; rear targets do not trigger pursuit/turning, windup canceled if no visible target.

## v2.5.6

Rock impacts only: more dust (18–60 puffs vs3–19), larger clouds (2.5x rock multiplier), opacity .3, lifetime4.2s. Ground dust and debris counts unchanged. Client-only.

## v2.5.7

Aura confined to both arms at all eight stages. Temporary test grant: nickname acediadelay gets 40 hits/8 power once per new session; normal consumption thereafter. Nickname test hook is not secure entitlement/authentication.

## v2.5.8

Temporary acediadelay test hook keeps maximum charge on each authoritative combat refresh, instead of one-time grant. Other players retain normal accumulation/consumption.

## v2.5.9

Remove max-charge full dismemberment. Zombie lethal hits at any stage detach just one random limb/head. Player death behavior unchanged.

## v2.6.0

Dead ragdolls lodge torso in rock on physical impact or boundary reflection, retain fallen limbs and terrain VFX. Living targets bounce normally. Zombie corpse remains until timed removal, player corpse until recovery/revival. Client-only.

## v2.6.1

Move colored kill counter below nickname and above overhead HP bar. Client-only.

## v2.6.2

Reduce rock debris size multiplier 3.5 to 1.7, dust and ground debris unchanged. Client-only.

## v2.6.3

Rebuild hand aura with GPU-animated local flame/shape instances (per-frame time uniforms, no 30Hz matrix stepping), smooth hand-velocity lag and independently emitted world-space embers. Seeded variable lifetimes, soft fade edges and gentle drift instead of synchronous spinning. Stage colors, arm-only coverage and density preserved.

## v2.6.4

Render-stage arm position/quaternion damping for local/remote standing avatars, bypass ragdolls. Aura emitter follows arm world transform with smooth rotational lag instead of rigid parenting. World-up buoyancy transformed into emitter space, curved lateral drift and stronger nonlinear swing trail.

## v2.6.5

Aura base exactly follows rendered arm transform without emitter position/rotation inertia. Particle-age-squared drift retains lag only for emitted flame, detached sparks unchanged. Emission base widened just outside arm (.42/.4), slightly taller/larger flame. Client-only.

## v2.6.6

Remove nickname-based unlimited max-power test grant. acediadelay now starts at zero charge and progresses normally, like other players. Release world reset clears old test charge.

## v2.6.7

Enable character depth occlusion for aura flame and detached embers: arm-only emission no longer overlays torso, legs or head through geometry. Client-only.

## v2.6.8

Stencil body-part mask: visible arms mark1, torso/head/legs mark2. Hand flames overlay arms and outside silhouette while rejected on other body-part pixels, replacing simple depth-test occlusion that hid aura inside hands. Renderer stencil enabled. Detached embers retain depth testing.

## v2.6.9

Fix screenshot head-cutout artifact: aura outer flame uses ordinary depth occlusion, separate shared-uniform pass overlays only visible arm stencil pixels. Remove inverse head/body cutout stencil. Flame rise shortened to arm length, direction primarily arm-local with small world buoyancy component, preserving base tracking and curved inertial tips.

## v2.7.0

Aura particles mix primary/darker same-hue variants, luminous core and expanded soft additive halo pass sharing instance geometry/uniforms. Existing arm overlay mask retained; no screen-wide bloom/postprocess. Client-only.

## v2.7.1

Raise aura overlay render order to110, overlay visible arms and surrounding silhouette while preserving head/torso/legs stencil exclusion. Client-only.

## v2.7.2

Render additive aura halo after base arm overlay, with matching body exclusion stencil and disabled depth occlusion. Increase halo opacity .1 to .22 so flame inside arm silhouette retains visible glow. Client-only.

## v2.7.3

Replace seventh aura stage black/red with red/white/pink flame and spark palette; power bar stage name/color updated. Other stages unchanged. Client-only.

## v2.7.4

Seventh aura stage is now yellow (flames, sparks, power bar), replacing red/white/pink. Client-only.

## v2.7.5

Skill1 Barrage: Digit1 on ground, 3s stationary six-arm rapid punches, server 2HP per100ms nearest frontal target, cooldown12s from activation. Server locks position/yaw and blocks normal punches, incoming knockback interrupts. Replicated extra arms and slot cooldown. Barrage can damage both players and zombies, no knockback until lethal hit.

## v2.7.6

Barrage contact applies 240ms refreshed hitstun: victim root/yaw locked server+client, attacks/skills blocked and NPC AI paused. Attacker orientation fixed during skill. Six arms strike from radial high/low/side origins. Replicated cyan/gold impact ring flashes.

## v2.7.7

Barrage visual strikes now use six separated high/mid/low lanes, independent staggered frequencies, fast eased extension and slower retract, outward curved approach. Hit flashes scatter across body height rather than one center. Damage/timing unchanged. Client-only.

## v2.7.8

All six barrage arms share an 8Hz cycle with evenly staggered phases; removed per-arm frequency differences, kept distinct target lanes. Client-only.

## v2.7.9

Ground angular braking applies to every ragdoll, not only aerial launches. Strong yaw damping and .3s stable-ground settle freeze eliminate persistent ground spinning; re-hit resets settle and wakes physics. Air tumble retained. Client-only.

## v2.8.0

Random player spawn on join and revival, respawnId handshake prevents stale poses overriding new spawn; clients reset ragdoll/history. Server wall impact damage based on normal collision speed, once per boundary crossing, applies to NPCs/players. Lethal wall contact stores replicated stuck root; player released on respawn, NPC corpse cleanup unchanged.

## v2.8.1

Living ragdolls wait for physical ground settle then a full second before standing. Server recovery lock includes flight, bounce, settling and one-second grounded delay. Re-hits reset the local timer; dead bodies never stand before respawn.

## v2.8.2

One-second grounded recovery delay is player-only. Zombies restored to previous timed recovery on server and renderer. Ground spin damping unchanged.

## v2.8.3

Player revival occurs three seconds after death for punch, Barrage, fall and wall kills; independent of recovery animation duration.

## v2.8.4

Ragdoll simulation follows absolute server hit age with fixed 240Hz steps rather than clamped render deltas. New hits reset to identical server-described initial state instead of viewer-dependent previous poses. Late joins catch up on the same timeline.

## v2.8.5

Recovery animation and completion use server until/recoverUntil for every viewer. Removed client-local physical-settle gate which could leave the owner lying after server recovery. Server landing/bounce and player-only one-second delay retained.

## v2.8.6

Enabled regular player-versus-player punch damage: 5–10 base HP, aerial double damage and existing charge scaling. Zombie attack and Barrage damage unchanged.

## v2.8.7

Removed exponential in-air knockback drag. Shared ballistic flight keeps horizontal momentum, ground sliding uses constant friction deceleration 18 units/s². Updated wall/fall speed estimates; removed rigid body linear air damping.

## v2.8.8

Dark burgundy wall splatter at replicated lethal/dead player wall pins. Procedural irregular decal with droplets and short drips; persists through respawn, fades at 50–60 seconds, capped at 64. Client-only, no external assets.

## v2.8.9

Player death poses remain as static corpse snapshots after revival. Independent cloned materials darken at 60–65s after observed death; remove at 80s, cap 40. Living respawn colors untouched. Client-local history, not replayed to late joins.

## v2.9.0

Zombie attacks independently roll 25% for aerial-equivalent damage/launch without jumping. Strong zombie base damage 6–12 HP, launch 34 horizontal/12.5 vertical, no player charge bonus. Existing windup retained.

## v2.9.1

Q dash follows camera-relative WASD direction or facing when idle. 0.22s at speed 26, 3s cooldown, no invulnerability or damage. Interrupted/blocked by ragdoll, stun, Barrage and respawn. Existing arena/character collision clamps retained.

## v2.9.2

Dash cooldown countdown/refill above aura bar. Dark fading body afterimages during fast non-ragdoll movement, local and remote; 280ms lifetime, 32-ghost cap, teleport filtering.

## v2.9.3

Punch begun during dash launches its target along locked dash direction with minimal vertical lift and a black trail. Launch speed 11+1.1 per aura stack; ground friction limits distance. Server dash window/cooldown tracks client activation, no extra charge consumption.

## v2.9.4

Increased dash-punch launch speed to 24+2 per aura stack (was 11+1.1). Straight direction and black trail unchanged.

## v2.9.5

Perfect dash strike: punch in initial 100ms dash window with close frontal target. Launch speed 52+2 per aura stack, lift 8. Red additive afterimages and short branching lightning bursts while moving; replicated perfectDash hit flag.

## v2.9.6

Dash punch target selection uses forward swept dash corridor from attack origin, not post-windup position beyond the target. Closest single target only, normal punches unchanged.

## v2.9.7

Hide player model/nameplate and arm flame during dash, retain dark trail. Replicate dashUntil for observers. Visibility restores after dash or interruption; no invulnerability.

## v2.9.8

Dash cooldown reduced to 1.5 seconds on client/server and HUD refill.

## v2.9.9

Brief distance/force-scaled camera shake for strong combat and hard terrain impacts. Perfect dash strongest; ordinary steps/jumps/Barrage ticks excluded. Capped non-stacking amplitude, smooth decay, respects reduced-motion preference.

## v3.0.0

Very hard rock collisions (normal impact speed >=30) shake every observing player regardless of distance. Other impacts retain distance falloff; reduced-motion preference still respected.

## v3.0.1

Removed Barrage keybind/HUD and disabled skill endpoint. Added 22 deterministic wooden bat ground props at identical map positions for every client; decorative only, no pickup/combat yet.

## v3.0.2

Empty slot 1 restored. E picks up nearby available bat with server ownership/distance checks; replicated hand bat and slot BAT indicator. Arm aura moved to bat emitter while equipped. Respawn releases bat to original ground position.

## v3.0.3

Equipped bat replaces alternating fist/kick poses with right-handed windup, horizontal swing and follow-through plus bat-ready idle stance. Shared animation renders for local and remote players; server forces right-handed equipped attacks.

## v3.0.4

Corrected bat stance arm pitch to face forward instead of backward; adjusted supporting arm and swing pitch.

## v3.0.5

Bat rests in raised shoulder pose, winds up and swings then returns. Short world-space swept ribbon follows bat during attacks, colored by aura stage or grey without charge. Shared local/remote animation and capped disposable ribbon segments.

## v3.0.6

Reworked bat choreography with five key poses: shoulder rest, load, snap, follow-through and return. Bat orientation solved independently in character space with grip anchored to hand, correcting upright-overhead resting bat. Coordinated torso/head/offhand motion and aura ribbon retained.

## v3.0.7

Bat swing lengthened to 0.78s with 0.32s server contact and 0.75s minimum attack interval. Right elbow angled outward instead of into head; wider windup, fast contact and distinct follow-through/recovery. Unarmed cadence unchanged.

## v3.0.8

Corrected screenshot-reported waist-level bat hold: raised hand outside shoulder and aligned bat horizontally rearward in character space. Updated matching windup and return keyframes.

## v3.0.9

Apply equipped bat pose at final render stage after attachment update; bypass independent arm damping for bat users so inverse-grip orientation matches displayed arm.

## v3.1.0

Transferred approved HTML bat choreography verbatim into shared bat-animation module: relaxed rigid grip, sharp strike with left follow-through, slow smooth return with wrist roll, restrained torso motion. 0.9s cycle, server hit at 0.3s, minimum interval 0.88s. Local and remote render use the same pose implementation.

## v3.1.1

Layer locomotion arm swing into bat stance: free arm full sway, bat arm 65%. Smoothly suppress gait during attack and restore during return; shared for owner and observers.

## v3.1.2

Bat first hit launches vertically (vy16, no horizontal velocity). Re-hit while marked lift is still before first ground contact triggers forward finisher at speed48+2 per aura stack, vy10. Bat airborne reach allows follow-up during 0.9s swing cadence; misses simply fall. Bat combo takes priority over dash launch.

## v3.1.3

Bat vertical combo starter requires attack initiated in air. Grounded bat attacks mildly push forward (speed7, lift2). Follow-up against an airborne bat-lift target remains available before landing.

## v3.1.4

Bat combo finisher launches horizontally with no upward velocity and a 0.45s straight flight segment before gravity resumes. Shared server/client trajectory; vertical starter unchanged.

## v3.1.5

Bat second-hit finisher now launches vertically upward (vy26+0.8 per aura stack), no horizontal velocity. Removed horizontal hover segment; gravity handles eventual descent.

## v3.1.6

Corrected bat finisher direction to forward (speed48+2 per aura stack), small lift4 prevents an immediate downward launch. First jump-hit vertical launcher unchanged.

## v3.1.7

Non-finisher bat attacks neither gain nor consume aura and use zero aura damage/launch scaling. Only airborne bat combo finisher scales with stored aura and consumes it on successful hit. Unarmed charge rules unchanged.

## v3.1.8

Restore aura gain on successful non-finisher bat hits, including jump starter. Starter still has no aura-dependent damage/launch and never spends charge. Finisher scales with and consumes stored charge.

## v3.1.9

Bat finisher at >=5 aura stacks launches at speed70–100 with no initial vertical impulse and a shared 0.65s straight-flight interval before gravity resumes. Lower-charge finishers and starter unaffected.

## v3.2.0

Straight-flight ragdolls now suppress gravity and net vertical drift during straightFlight interval, with rendered torso altitude anchored to replicated launch height. Restore gravity after interval. Fixes visual body dropping below otherwise horizontal replicated root.

## v3.2.1

Q during ragdoll/stun attempts server-rolled 50% escape. Every valid attempt spends 1.5s dash cooldown; success clears stun/ragdoll and grants 260ms hit protection for escape dash. Replicated escapeId resets owner/observer ragdolls; dead players excluded.

## v3.2.2

Rock dust uses irregular procedural multi-lobed cloud texture, smaller stretched puffs, outward wall-normal burst, curved drift and bounded expansion instead of giant radial glow spheres. Reduced rock dust count, varied grey tones; ground effects unchanged.

## v3.2.3

Rock dust puff size increased 2.5x while keeping irregular directional plumes, bounded growth, particle counts and debris sizes unchanged.

## v3.2.4

Rock dust lifetime extended from 4.2 to 8 seconds with existing gradual fade. Ground dust unchanged.

## v3.2.5

Rock dust rises after initial burst and drifts slowly across map in shared wind direction with gentle turbulent sway. Eight-second lifetime and ground smoke unchanged.

## v3.2.6

Rock dust lifetime 30 seconds, visible opacity sustained to 18s then smooth fade. Increased vertical rise to 1.15 units/s and wind drift to (1.4,0,0.65) units/s for clearly visible cloud transport. Ground dust unchanged.

## v3.2.7

Rock dust wind now follows inward wall normal with slight tangential drift instead of fixed world direction. Particle centers constrained within arena; rise and 30-second life retained.

## v3.2.8

Rock smoke disperses into independently diverging puffs, stretches horizontally and loses density with age instead of remaining a compact floating ball. Inward wind, rise and 30-second expiry retained.

## v3.2.9

Removed needle-like rock smoke stretching: near-equal puff axes, slower diffusion and time-based gentle rotation instead of frame-accumulated spin. Retains irregular texture, inward drift and 30-second fade.

## v3.3.0

Added separate 240ms wall impact needle bursts: fast eased extension and smooth opacity decay, oriented inward from wall, strength-scaled, capped and debounced. Long-lived rock dust unchanged.

## v3.3.1

Wall impact spikes thickened 3.6x, lengthened roughly 2x, brightened and kept visible for 420ms with brief opacity hold before fade. Render after dust with normal depth occlusion.

## v3.3.2

Replaced solid bright impact cones with tapered jets of irregular grey dust puffs. Fast radial extension, widening and smooth 550ms dissolution; long rock smoke unchanged.

## v3.3.3

Smoke impact jets enlarged and brightened, render after long smoke, burst outward in 140ms then continue drifting while dissolving over one second. No solid spikes or additive glow.

## v3.3.4

Connect smoke impact jets with overlapping puffs from zero distance and shared dense central cloud. Removed uniform outward offset that detached every strand from its origin.

## v3.3.5

Smoke jet particles no longer disappear as a separate one-second flash: fast initial jet expansion blends into widening rising inward-drifting dust over the same 30-second smoke lifetime. Lower sustained density and cap eight active bursts.

## v3.3.6

F while airborne with bat launches target in a very high ballistic arc: vertical40, forward18 (~28.6 extra height). Separate from normal LMB lift/finisher combo, no aura spending/scaling, bat swing retained instead of kick.

## v3.3.7

Airborne F bat huge-arc launch now rolls 10% on successful target hit. Otherwise uses ordinary bat jump launcher; no miss/no-damage penalty. Roll is server-side.

## v3.3.8

Failed 10% airborne F bat proc falls back to ordinary mild forward bat knockback, not vertical combo launcher.

## v3.3.9

Rebalanced active combat to 20–25 hits per 100HP: normal4, aerial/dash/combo5 for players and zombies alike. Removed aura damage-to-100 scaling while retaining launch strength. Each hit descriptor has a combined direct+environment damage budget of5 across wall/floor contacts; independent falls capped5.

## v3.4.0

Environmental damage separate from direct attack: up to5 extra HP per ragdoll across wall/floor contacts, speed-scaled, normal jumps safe. Living players and zombies regenerate4 HP/s after5 seconds without damage; damage resets delay, dead entities never heal. Server-time integration prevents repeated roster calls accelerating healing.

## v3.4.1

Aura adds0.25 direct HP damage per consumed/used charge stack, capped+2 at8. Only existing aura-enabled attacks scale; bat starters remain independent. Strong hit damage5–7, environment unchanged.

## v3.4.2

Reduced health regeneration from4 to1 HP/s. Five-second no-damage delay retained for players and zombies.

## v3.4.3

Health regeneration now restores1 HP per5 seconds (0.2 HP/s), after existing5-second damage-free delay.

## v3.4.4

Removed distance fog. Added procedural blue gradient sky, slowly drifting layered clouds, sun disc/halo and angular sun rays aligned with directional light. Single sky draw, no external assets, rock smoke retained.
