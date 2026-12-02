// Runs in <head> before the first paint (a classic script, so it blocks the parser for a moment
// and the page never shows the launch overlay it does not need). The launch story plays only on
// a cold start that opens Home with motion allowed; otherwise <html> gets "no-launch" and the
// overlay (index.html) is hidden from the first frame, so a reload for the language switch does
// not flash it. src/lib/launch.ts reads the same class and the same sessionStorage key.
(function () {
  var skip = false;
  try {
    skip = !!sessionStorage.getItem("belun.launched");
  } catch (e) {
    // no storage: decide by the address and the motion setting alone
  }
  var hash = location.hash;
  if (hash && hash !== "#" && hash !== "#/") skip = true;
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) skip = true;
  } catch (e) {
    // no matchMedia: keep the story
  }
  if (skip) document.documentElement.className += " no-launch";
})();
