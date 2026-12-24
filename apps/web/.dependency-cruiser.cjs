/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'features-are-isolated',
      comment: 'What two features need moves up to src/shared.',
      severity: 'error',
      from: { path: '^src/features/([^/]+)/' },
      to: { path: '^src/features/', pathNot: '^src/features/$1/' },
    },
    {
      name: 'shared-knows-no-feature',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/(features|app|system)/' },
    },
    {
      name: 'features-do-not-know-the-system',
      severity: 'error',
      from: { path: '^src/features/' },
      to: { path: '^src/(app|system)/' },
    },
    {
      name: 'components-do-not-call-the-api',
      comment: 'Pages and server actions call api.ts. Components receive data by props.',
      severity: 'error',
      from: { path: '/components/' },
      to: { path: '(/api\\.ts$|^src/shared/http/)' },
    },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '\\.test\\.tsx?$' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
}
