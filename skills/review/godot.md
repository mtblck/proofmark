# Reviewing a Godot game

What each area checks when the project type is Godot, on top of its section of
`areas.md`. Every reviewer reads "How the change is stored" and its own section.
Structure rules live in `../architecture/profiles/godot.md`.

The bugs that matter most in a game rarely crash. The code runs, the tests pass, and
something looks, sounds or plays wrong. So for each changed behaviour ask three things:
what does the player see and hear, where else in the world does this code run (another
level, height, scene or state), and would any test notice if it were wrong?

## How the change is stored

- First read `project.godot` for the engine version, renderer (`rendering_method`),
  physics interpolation, autoloads, layers and input map. Findings depend on them. Check
  engine behaviour you aren't sure of against the repo's other uses or the docs for that
  version, and don't report a guess.
- `.tscn`, `.tres`, `.gdshader` and `.gdshaderinc` are source: read them. In a scene,
  check that each `ext_resource` path exists at the head, that the script's `@export`
  values and the node names used by `$Path`, `%Name`, `get_node` and animation tracks
  still match, and that signal `[connection]`s name methods that exist.
- Binary files (`.glb`, `.blend`, textures, audio, fonts) can't be reviewed as text. Check
  their name, size and `.import` settings, and Read images a player will see. List under
  **Not read** only a binary whose content the change depends on and nothing else
  shows (a new model with no picture of it); routine assets go under **Checked**.
- A new or replaced asset has its `.import` file committed, unless the repo ignores them
  on purpose. `.godot/` is never committed. From Godot 4.4, `.uid` files are committed
  with their script or shader, unless the repo ignores them and uses no `uid://` paths.
- A renamed, moved or deleted file leaves no `res://` path behind. Grep the whole
  project for the old path and file name, including paths built from strings
  (`"res://sounds/%s.ogg" % name`) and names in data files.
- Path case matches the file exactly. A wrong case works on macOS and Windows and fails
  on Linux and in every exported game.

## Correctness

**Node lifetime**
- After every `await` (a timer, a tween, a signal), the node, its target or the scene may
  be gone or the state changed. Look for a freed object used, `get_tree()` on a node
  that left the tree, and a sequence that carries on after the fight ended.
- `_ready` runs once. A node removed and added again doesn't get it, so signals, groups,
  audio, input mode and camera set there need `_enter_tree` or an explicit call; what was
  playing or tweening when it left is stopped, resumed or restarted on purpose.
- A signal connected each time something opens is connected once or disconnected. A
  `queue_free()`d node still exists until the end of the frame: code that counts
  children or looks one up straight after sees it.
- A `Resource`, material, or Dictionary/Array from a `static var` or loaded data is shared:
  changing it for one enemy changes them all, unless it is duplicated first. One from a
  `const` is read-only, so changing it is an error.

**Space, time and state**
- When a sound, animation or effect changes length, strength or name, check **every** place
  that plays it (Grep for it): the animation paired with it, the cooldown, the wait before
  the next step, and what the character does meanwhile (sliding in a planted pose).
- World positions written as fixed numbers. A height, ground level or facing that is right
  in one place is wrong on a hill, indoors or in another level. Ask for it relative to
  the node, the floor (a ray cast) or a marker. Check global against local space, and that
  a model's forward matches the code (`-Z` in Godot, `+Z` in many imported models).
- Movement and timers use `delta`, and smoothing is frame-rate independent
  (`1 - exp(-k * delta)`, not `lerp(a, b, 0.1)` each frame).
- With physics interpolation on: things move in `_physics_process`, tweens and animations
  that move them run on the physics tick, a teleport or spawn calls
  `reset_physics_interpolation()`, and a camera moved in `_process` follows
  `get_global_transform_interpolated()`. That camera and anything else moved in `_process`
  (a sky, a marker on a bone) turns its own interpolation off. Otherwise things shake or streak.
- Taking control away (a fight, a cutscene, a menu, a pause) covers everything: input,
  velocity, the animation that is playing, looping sounds, enemies, timers. And giving it
  back restores each one, on every way out: win, lose, flee, cancel, scene change.
  `process_mode` is right for what must run while the tree is paused.
- Collision layers and masks: who can now hit, block or trigger this, and does the
  camera's or a sight ray hit it too? Triggers fire once when they should, and not for a
  companion or enemy when only the player counts.

**The player's path**
- Can the change trap the player, or let them skip a gate? Trace a fall, a retreat, a
  second visit, doing things in the other order, and arriving without the item or
  ability. A trap with no way out is 🔴.
- Quest, flag and unlock changes: each flag set is read somewhere, each one read is set on
  every route, and what was earned survives a level change and a save.
- Combat and economy: rounding, zero and negative amounts, a target that dies mid-turn, an
  empty or one-member team, and every other ability that used a changed rule. Text and
  previews show the number the game really applies.
- Random picks are seeded where a test or save depends on them.

**Exported game**
- `FileAccess`, `DirAccess` or `Image.load` on an imported file under `res://` works in the
  editor and fails in an export: use `load()` and `ResourceLoader.list_directory()`.
  If the repo has an export preset, files Godot doesn't treat as resources need its
  include filter.
- Nothing is written to `res://`; debug keys and cheats are off in release builds.

## Rendering, shaders and sound

Runs as its own reviewer, beside correctness, whenever the PR touches a shader, material,
model, light, sound or how one is played: a general pass reads past these. Report it as
part of correctness.

- The feature exists in the project's renderer. Compatibility has no compute shaders,
  volumetric fog, SDFGI, VoxelGI, SSIL, screen-space reflections, TAA, light projectors
  or CompositorEffects, among others; it fails quietly or shows a warning nobody reads.
- Shaders: a uniform set from code exists under exactly that name (a wrong name is
  silent); division by zero, `pow` or `sqrt` of a negative and normalising a zero vector;
  colour textures use `source_color` and data textures don't; `TIME` effects still behave
  after long play; transparent surfaces sort and don't vanish behind water or
  other screen-reading materials.
- Levels of detail look alike where they swap. Bounds (`custom_aabb`, extra cull margin)
  cover what a vertex shader or skeleton moves, or the mesh pops out at screen edges.
- New meshes get the project's own material or outline pass like their neighbours, and
  scale, pivot and facing match how the code places them.
- 3D sound: Godot turns it **up** inside `unit_size`, limited only by `max_db` (default +3
  dB). For each `AudioStreamPlayer3D` whose loudness the PR sets or changes, write down
  `volume_db`, `max_db`, `unit_size` and how close the player can get. A loop with
  `volume_db` well below `max_db` swells up close, so lowering `volume_db` alone doesn't
  make it quiet there. The listener is the camera unless an `AudioListener3D` is current. Loops have looping on in
  their import settings, and new sounds use the right bus, so volume settings reach them.

## Tests, docs and repo rules

- Find how this repo tests: GUT, GdUnit4, headless scripts, or test players (bots) that
  play the game. Judge new behaviour by whether one of those would fail without it.
- **A headless pass proves nothing about what is drawn or heard.** For a change to
  something visible, look for evidence that someone looked: screenshots, a video, or the
  PR saying pictures were checked. A visible change with none is 🟡, naming the scene and
  the moment to capture. For sound, the levels can be checked in code; how it sounds is a
  person's call, so say so instead of guessing.
- List which existing tests cover the changed systems. If the PR says which it ran, one it
  should have run and didn't is 🟡, and so is naming none, also when `REVIEW.md` asks for the
  list. This applies most to shared code: a change for one
  level is run in every level that uses it. Give one gap one finding, even when a test and a picture are both missing.
- Check what the test players switch off (sound muted, effects or waits skipped): a pass
  says nothing about those.
- A change to levels, damage, health or who appears where: the balance test, if there is
  one, measures the new numbers, and its result is in the PR.
- A test that checks a flag the code just set, waits a fixed time and checks nothing, or was
  loosened to pass is a finding. So is an expected number changed with no reason given.
- Design documents, level layouts and control tables the change makes wrong are docs.

## Security and privacy

Skip the checklists' web, database and browser sections unless the game has a server,
accounts or a web page. Secrets, CI, dependencies and "Don't report" still apply. The
attack surface is small, so don't invent one.

- Saves, mods and downloads are untrusted files. `load()` or `ResourceLoader` on a `.tres`,
  `.res` or `.tscn` from `user://` can run scripts inside it: use JSON, or
  `store_var` and `get_var` without objects. `bytes_to_var_with_objects`, `get_var(true)`, `str_to_var`,
  `ConfigFile` (it can load resources too; fine for the player's own settings), `Expression` and `OS.execute` on such data are 🔴 when a player could get the file from
  someone else.
- No API keys or signing passwords in scripts, `export_presets.cfg` or asset scripts: an
  exported game can be unpacked. `.godot/export_credentials.cfg` is never committed.
- Play logs, crash reports and analytics: what is recorded, whether it leaves the machine,
  and whether the player is told.
- Multiplayer: the server checks what an `@rpc("any_peer")` call asks for.
- New assets, fonts and addons have a licence that allows a sold game, noted where the
  repo keeps them.

## Accessibility

- Every action is in the input map, works on keyboard and gamepad, and doesn't share a key
  with another action live at the same moment. Prompts show the key really bound.
- Menus: something has focus when one opens, every item can be reached without a mouse,
  back works, and focus returns afterwards.
- No information by colour or sound alone; text is readable at the smallest supported
  window; no flashing over three times a second; shake and flashes can be turned off.
- Timed inputs and holds have some leeway or an option.

Grade by whether a player is stopped (🔴) or hindered (🟡). In a prototype, a missing
option menu is 🔵.

## UI and UX

Use "Games (Godot)" in `../ux/checklist.md`, and check:

- The player can tell what happened and why: a refused action says why, a hit, catch or
  unlock is seen and heard, a new ability is introduced where it is first needed.
- The camera sees the action everywhere it can happen, including narrow, high and dark
  places, not just where it was built.
- Text fits its box with the longest name or number, and skipping or mashing the button
  doesn't lose a choice or repeat a line.
- Whether something is *fun* isn't a finding. A rule that contradicts the repo's own design
  document is.

## Performance

A steady 60 frames a second leaves 16.7 ms a frame, and 120 leaves 8.3. The web
thresholds in `../performance/checklist.md` don't apply. Use the repo's budget if it has one.

- **Every frame** (`_process`, `_physics_process`, `_draw`, shaders covering the screen):
  tree searches (`get_nodes_in_group`, `find_child`), `load()`, new nodes, materials or
  meshes, string building, `queue_redraw()` with nothing changed, a ray cast or path query
  per creature. Estimate how many times it runs: ten things once a frame rarely matter.
- **Hitches**: `load()` of something big, building a level or mesh, or the first use of a
  shader during play, not while a level is loading. Preload or thread big loads
  (`ResourceLoader.load_threaded_request`). That doesn't help a shader in Compatibility:
  draw it for a frame behind the loading screen or a fade.
- **Drawing**: many copies of one mesh as separate nodes (use `MultiMesh`), a new material
  per copy, overlapping transparent layers, many shadow-casting lights, `SubViewport`s
  that update when nobody sees them, extra passes (an outline doubles the triangles).
- **Assets**: triangle count and texture size against how big it is on screen and against
  similar assets in the repo; VRAM compression and mipmaps on for 3D textures.
- **Growth**: nodes, timers, tweens or decals added during play and never freed; levels kept
  in memory after leaving, unless the repo says that's intended.

🟡 needs a count or a measured time, or clear per-frame waste in something numerous. A
frame-time number in the PR counts only with the machine and resolution it came from;
software rendering in a cloud container says nothing about a real graphics card. 🔴 is a
measured drop below the target frame rate, or growth without limit in normal play.
