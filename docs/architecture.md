# Two builds, one library

Both builds call loadLibrary in content.mjs. It reads the display text in content/ and seven project objects in src/projects.json, validates counts and links, and escapes markup delimiters before embedding the library. The flat reader uses src/ and build.mjs. The town entry uses town/main.js and town/build.mjs. Both use the same locked esbuild package.

The lab flag writes a simulated driving harness to town/checks/lab.html. Keep that file separate from site/. For reproducibility, compare both generated HTML files against the committed copies with git diff --exit-code -- site.
