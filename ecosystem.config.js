module.exports = {
  apps: [
    {
      name: 'hermes-web',
      script: '.next/standalone/server.js',
      cwd: '/Users/lijing/Projects/hermes-web',
      env: {
        NODE_ENV: 'production',
        PORT: '3010',
      },
      max_memory_restart: '1G',
    },
    {
      name: 'hermes-ws-bridge',
      script: 'scripts/hermes-ws-bridge.js',
      cwd: '/Users/lijing/Projects/hermes-web',
      env: {
        NODE_ENV: 'production',
      },
      max_memory_restart: '512M',
    },
  ],
}
