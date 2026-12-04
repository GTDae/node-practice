# Debugging Node

Three ways to stop a Node program and look inside it.

1. **VS Code's JavaScript Debug Terminal.** Open the command palette, choose
   "Debug: JavaScript Debug Terminal", and run any `node` command in it. The
   debugger attaches by itself. Click left of a line number to set a
   breakpoint first.
2. **A launch configuration.** `.vscode/launch.json` in this repo has two.
   Pick one in the Run and Debug panel and press F5.
3. **No editor at all.** `node inspect file.js` gives a debugger in the
   terminal. `node --inspect-brk file.js` waits for Chrome DevTools to attach
   at `chrome://inspect`.

While paused you can step over a line, step into a function, step out of one,
read every variable in scope and run expressions in the debug console.

A `debugger;` statement in the code is a breakpoint written by hand. It does
nothing unless a debugger is attached.
