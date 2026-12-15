import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TheVideoPlayer from './TheVideoPlayer.vue'
import type { Directive } from 'vue'

/** Local placeholder page shown in the iframe instead of the YouTube embed. */
function placeholderDoc(url: string) {
  return (
    '<body style="margin:0;height:100vh;display:grid;place-items:center;text-align:center;' +
    'background:#1d727c;color:#fff;font-family:sans-serif">' +
    `<div><p style="font-size:1.5rem;margin:0 0 .5rem">&#9654; Tutorial video</p>` +
    `<p style="opacity:.7;margin:0;font-size:.8rem">${url || 'no source'}<br>(not loaded in Storybook)</p></div></body>`
  )
}

/**
 * Keeps the player's iframe from loading the real (hard-coded) YouTube URL.
 * `created` runs once the component's DOM is built but before it is inserted
 * in the document, so the iframe has never been connected with its `src`.
 * Later `src` updates (locale switch) are caught by an own-property setter.
 */
const noRemoteVideo: Directive<HTMLElement> = {
  created(el) {
    el.querySelectorAll('iframe').forEach((iframe) => {
      const blocked = iframe.getAttribute('src') ?? ''
      iframe.removeAttribute('src')
      iframe.dataset.blockedSrc = blocked
      iframe.srcdoc = placeholderDoc(blocked)
      Object.defineProperty(iframe, 'src', {
        configurable: true,
        get: () => '',
        set: (url: string) => {
          iframe.dataset.blockedSrc = url
          iframe.srcdoc = placeholderDoc(url)
        },
      })
    })
  },
}

/**
 * Embedded tutorial video (YouTube, French or English video depending on the locale).
 * The component has no props and hard-codes its YouTube URL, so in Storybook
 * the iframe shows a local placeholder instead (the blocked URL is kept in
 * `data-blocked-src`): no request is made to YouTube.
 */
const meta = {
  title: 'Base/Media/TheVideoPlayer',
  component: TheVideoPlayer,
  render: () => ({
    components: { TheVideoPlayer },
    directives: { noRemoteVideo },
    template: '<TheVideoPlayer v-no-remote-video />',
  }),
} satisfies Meta<typeof TheVideoPlayer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The player keeps the video aspect ratio in a narrow container. */
export const Narrow: Story = {
  render: () => ({
    components: { TheVideoPlayer },
    directives: { noRemoteVideo },
    template: '<div style="max-width: 360px"><TheVideoPlayer v-no-remote-video /></div>',
  }),
}
