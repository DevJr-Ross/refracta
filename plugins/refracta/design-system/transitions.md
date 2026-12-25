# Transitions

| From, to | Piece | How it behaves |
|---|---|---|
| Light section to dark | `RisingPanel` | A panel lying at 58° stands up as you scroll, and is upright before its title reaches the middle. Wide screens only. |
| Page to page | `view-transitions.css` | The chosen picture travels. Both pages give it the same `view-transition-name`. Where unsupported, the page simply changes. |
| One filter to another | `FilterGrid` | Cards travel from where they were seen, keeping speed, even in the middle of another change. Those leaving shrink to 0.82 and fade faster than the others arrive. |
| One order to another | `FilterGrid` | Drag, handle or arrow keys. The order reaches the DOM only on release. |
| Globe to reader | `GlobeExplorer` | The camera dives, and on arrival HTML opens in the same place and the canvas stops. |
| Message to confirmation | `MessageForm` | The window contracts while waiting and a wave uncovers the answer. On refusal it returns to the form. |

## Rules

- A transition explains where something went. If it explains nothing, change at once.
- Never make people wait: a second action during a transition takes over from where things are.
- Name only the one picture that travels. Many names at once are slow and confusing.
- The state is in the address when it is worth sharing, and Back returns to the same point and the same filter.
