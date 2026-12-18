// Server builds never read content from disk; this replaces ./site-file there so the
// Worker bundle has no node:fs dependency.
export function loadFileSite(): never {
  throw new Error('loadFileSite is only available in static builds');
}
export function fileSeoOptions(): never {
  throw new Error('fileSeoOptions is only available in static builds');
}
