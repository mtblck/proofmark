/** What site-kit needs to know about this site. Its pages are listed in src/pages.json. */
export default {
  slug: 'proofmark',
  title: 'Proofmark',
  repo: 'mtblck/proofmark',
  description:
    'A Claude Code plugin that reviews pull requests and audits whole projects. It runs only the review areas a change needs, measures every file a change touches, and posts nothing a second agent couldn’t verify.',
  fonts: [
    { pkg: '@fontsource-variable/rethink-sans', css: 'index.css' },
    { pkg: '@fontsource/ibm-plex-mono', css: '400.css' },
    { pkg: '@fontsource/ibm-plex-mono', css: '500.css' },
  ],
}
