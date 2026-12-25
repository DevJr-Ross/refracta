# Graphics levels

| Level | When | What people see |
|---|---|---|
| A | A real WebGPU adapter, 4 cores or more, 4 GB or more when the browser says so | Everything |
| B | WebGL2 without software rendering | Rows, curl, wave; CSS glass, film and bars |
| C | No GPU, reduced motion, motion paused, or data saver | Composed still versions |

The level in use is the lower of what the device can do and what the person prefers.

- **Detection** runs once, when the first effect is less than a screen away and the browser is idle. Pages with no effect never pay for it.
- **The arbiter** lets one canvas draw: the one with the largest visible area. The others stop, and distant ones free their memory.
- **The governor** watches 60 frames at a time. Above 24 ms on average it lowers the resolution (2, 1.5, 1) and, after two slow averages at the lowest, the level. It never climbs back in the same visit.
- **Loss** of the graphics context drops one level at once, showing the still version in the same paint.
- `?gpu=a|b|c` forces a level, in development only.

`<html>` carries `data-level` and, when motion is off, `data-still`. Style from those two attributes.
