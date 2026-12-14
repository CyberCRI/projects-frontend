import type { StorybookConfig } from '@storybook-vue/nuxt'

const config: StorybookConfig = {
  stories: ['../src/components/**/*.mdx', '../src/components/**/*.stories.@(js|ts)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook-vue/nuxt',
    options: {},
  },
  docs: {
    defaultName: 'Docs',
  },
  async viteFinal(viteConfig) {
    // Lets app code detect Storybook (see src/plugins/appInit.ts) and skip
    // side effects such as API bootstrapping, Keycloak login and Sentry.
    viteConfig.define = {
      ...viteConfig.define,
      'import.meta.env.STORYBOOK': JSON.stringify('true'),
    }
    return viteConfig
  },
}

export default config
