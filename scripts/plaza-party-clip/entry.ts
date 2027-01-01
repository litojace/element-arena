// The real client for the clip (see net.ts), its account API answered as in
// the visual harness, each page as its own player. It keeps what the page
// asked the sound for (window.__sounds), which mix.py makes the sound of.
import "../../tests/visual/harness/languages";
import "../../tests/visual/harness/motion-asked";
import "../../tests/visual/harness/title-skip";
import "../../tests/visual/harness/fake-api";
import "./as-me";
import "../../tests/visual/harness/redesign";
import "../../tests/visual/harness/pet-redesign";
import "../../apps/client/src/main";
