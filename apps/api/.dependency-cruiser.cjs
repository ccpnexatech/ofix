/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'domain-is-pure',
      comment:
        'Domain code imports only its own module, shared/domain and the contracts of @ofix/shared.',
      severity: 'error',
      from: { path: '^src/([^/]+)/domain/', pathNot: '\\.spec\\.ts$' },
      to: {
        pathNot: ['^src/$1/domain/', '^src/shared/domain/', '@ofix/shared', 'packages/shared/'],
      },
    },
    {
      name: 'modules-are-isolated',
      comment: 'Modules talk through a port in the domain, never by importing each other.',
      severity: 'error',
      from: { path: '^src/([^/]+)/', pathNot: '^src/shared/' },
      to: { path: '^src/[^/]+/', pathNot: ['^src/$1/', '^src/shared/'] },
    },
    {
      name: 'shared-knows-no-module',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/[^/]+/', pathNot: '^src/shared/' },
    },
    {
      name: 'use-case-does-not-call-use-case',
      severity: 'error',
      from: { path: '^src/[^/]+/domain/use-case/(.+)\\.ts$', pathNot: '\\.spec\\.ts$' },
      to: { path: '/domain/use-case/' },
    },
    {
      name: 'only-repositories-use-the-database',
      severity: 'error',
      from: {
        path: '^src/',
        pathNot: ['/infrastructure/repository/', '^src/shared/infrastructure/database/'],
      },
      to: { path: ['@ofix/database', 'packages/database/'] },
    },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: ['node_modules', 'packages/'] },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
}
