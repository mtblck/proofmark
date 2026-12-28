# Profile: Godot game

Godot 4 with GDScript (C# where the repo uses it). Read with the general rules in
`../checklist.md`. This is about structure; what breaks at runtime, by review area, is in
`../../review/godot.md`.

## Scenes and nodes

- **Composition over inheritance.** Behaviour comes from child nodes and small
  components (a `Health`, `Hitbox` or `StateMachine` node) rather than deep
  `extends` chains or one script that does everything for an entity.
- **Each scene runs on its own.** A scene can be opened and played with F6 without
  the rest of the game; it doesn't reach up the tree for nodes it assumes exist.
- **Call down, signal up.** A parent calls methods on its children; a child emits
  signals and never calls its parent or siblings. `get_parent()`,
  `get_node("../..")`, `get_tree().root.get_node(...)` and long `$A/B/C/D` paths
  across scene boundaries are 🟡 findings. Use `@export` node references or
  `%UniqueName` inside a scene.
- **Autoloads are few and narrow.** Global singletons for true globals only (save
  system, settings, an event bus, audio). A new autoload, or game logic added to an
  existing one, needs a reason. Autoloads don't hold references to level nodes.
- **Data in resources.** Item stats, enemy tuning, levels and dialogue are custom
  `Resource` (`.tres`) types or data files with `@export`ed fields, not constants
  hard-coded in scripts. Designers tune them in the inspector.

- **Worlds built in code** (a level made by scripts from a data file, scenes that are only a
  root and a script) are a valid choice, not a finding. Then the same rules apply to the
  scripts: layout numbers live in the data file, the builder is separate from the rules
  of play, and each level still runs on its own.

## Scripts

- Static typing everywhere (`var speed: float`, `func hit(amount: int) -> void`);
  the project setting that warns on untyped code is on.
- `class_name` for reusable types; no stringly-typed lookups where a type would do.
- Frame-rate independence: movement and timers use `delta`; physics goes in
  `_physics_process`, not `_process`. No heavy work (allocations, searches,
  `get_nodes_in_group`) every frame: cache, use signals or a `Timer`.
- Signals are connected in code or the editor consistently within a scene, and
  disconnected or freed with their owners. Nodes are freed with `queue_free()`.
- State machines for anything with more than three states (player, enemy AI, UI
  flow), not nests of booleans.
- Input goes through the Input Map (named actions), never hard-coded keys, so
  remapping and controllers work.

## Project hygiene

- Save data is versioned and migrated; loading an old save never crashes. Use
  `user://`, never `res://`, for anything written at runtime.
- Scene files (`.tscn`) in a PR: check for accidental changes (huge diffs from
  re-saving, broken `ExtResource` paths, absolute paths).
- Export presets don't include secrets; debug-only code is behind
  `OS.is_debug_build()`.
- Test players (bots) and picture-taking scripts count as tests: exempt from the size
  limits, but they live in their own files and game code doesn't depend on them.
- Assets follow the repo's folder convention (by feature or by type, but one).

## Player-facing

- Pause, settings (volume, controls, display) and a way to quit exist and persist.
- UI scales with resolution (anchors and containers, not fixed positions); text is
  readable at 720p.
- Accessibility basics: remappable controls, no information by colour alone,
  subtitles or captions for spoken lines, an option to reduce screen shake and
  flashing.
