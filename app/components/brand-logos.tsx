/**
 * The real GitHub and LinkedIn marks, set inside a line of text like the
 * portrait: after the word, in the same thin grey frame and slightly turned,
 * sized from the font and part of the link.
 *
 * - GitHub: the Invertocat (Octicons `mark-github`), in the text colour, as
 *   GitHub asks for a one-colour mark.
 * - LinkedIn: the "in" bug in LinkedIn blue (#0A66C2) with a white "in".
 * - X: the X mark, in the text colour, as X asks for a one-colour mark.
 */
const logo =
  "ml-1.5 inline-block size-[1.5em] shrink-0 rounded-[0.3em] border-[1.5px] border-[var(--line-strong)] p-[0.14em] align-[-0.35em] dark:border-[color-mix(in_srgb,var(--text-muted)_55%,transparent)]";

export function GitHubLogo() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
      className={`${logo} rotate-[5deg]`}
    >
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}

export function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`${logo} -rotate-[4deg]`}>
      <rect width="24" height="24" rx="3" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452z"
      />
    </svg>
  );
}

export function XLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={`${logo} rotate-[-3deg]`}
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}
