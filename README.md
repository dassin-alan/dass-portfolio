# Dass World · V11

[Read the six engineering cases](site/index.html#works) in the offline reader or open the project directory in town. The AI lab, research institute, library, arcade and home also carry related cases. Each includes a failure, its mechanism, a reproduction command and a reviewed source link. See [shared data](src/exhibits.json).

![Driving toward the studio](docs/driving.png)

**Can a visitor still read a story after the 3D renderer fails?** [Case study and design decisions](docs/engineering.md) · [Project origins](PROVENANCE.md) · [CI runs](https://github.com/dassin-alan/dass-portfolio/actions/workflows/ci.yml)
[简体中文](README.zh-CN.md)

Drive a small Three.js town, walk into six buildings and explore seven project stories and five garden essays. Try the editing studio, leave a note on a frame, then follow a project into the flat reader.

**Start offline**. Download the source tree and open [site/world.html](site/world.html) locally in a WebGL 2 browser. Keep [site/index.html](site/index.html) alongside it for reading on low-power devices. No server, API keys or account needed.

## Rebuild and test

From the repository root with Node.js 24 and npm, run the following commands. Installation needs a registry or a populated npm cache.

~~~sh
npm ci --prefix town --ignore-scripts
node build.mjs
node town/build.mjs
node --test --test-concurrency=1 town/tests/*.test.js checks/dom/studio.test.mjs
node town/build.mjs --check-lab
node checks/dom/integration.mjs
node checks/reproducibility/driving-stress.mjs
~~~

[Controls](docs/controls.md) · [Architecture](docs/architecture.md) · [Compatibility](docs/compatibility.md) · [Third-party notices](THIRD_PARTY_NOTICES.md)

The stories use local illustrations and demos. Progress depends on browser storage. DOM and physics tests simulate input and do not measure device frame rates.
