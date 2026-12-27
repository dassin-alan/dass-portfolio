# Can a visitor still read a story after the 3D renderer fails?

The earlier DOM suite substitutes a GPU stub and simulated layout. It is useful for logic tests. Running the compiled world in Chromium also exercises WebGL creation, rasterization and recovery. On context loss the fallback link must lead to the flat reader.

## Reproduce the case

From the repository root after installing the dependencies listed in the README, run

```sh
node checks/browser/smoke.mjs
```

## Decision 1 · Keep two independent entry points

A visitor with WebGL disabled can use index.html. Build both pages from the same content and keep all assets local so that navigation works from a file or a Pages subdirectory.

## Decision 2 · Separate rendering from performance

Software WebGL can verify a drawing path. It says little about smoothness on a phone. Record real device timings separately, including the selected quality and resolution.

## Limits

A software-rendered smoke test does not establish hardware FPS or mobile usability.

## Reproduce the browser check

Use Node 24 in a clean checkout. Build the pages first where the README specifies a build. Chromium runs in an isolated profile. The test never signs in.

~~~sh
npm ci --prefix checks/browser --ignore-scripts
node checks/browser/node_modules/playwright/cli.js install chromium
node checks/browser/smoke.mjs
~~~
