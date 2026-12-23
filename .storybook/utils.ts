/**
 * Small helpers that implement the story conventions
 * (see src/components/base/WritingStories.mdx).
 */
import { ICONS, type IconImageChoice } from '~/functs/IconImage'
import { useArgs } from 'storybook/preview-api'
import { computed, type Component } from 'vue'
import { fn } from 'storybook/test'

/** Every icon name available to IconImage, sorted. */
export const ICON_NAMES = Object.keys(ICONS).sort() as IconImageChoice[]

/**
 * argType for a prop that takes an icon name: a select listing every icon.
 *
 * @example argTypes: { btnIcon: iconArgType() }
 */
export function iconArgType(extraOptions: string[] = []) {
  return {
    control: 'select' as const,
    options: [undefined, ...extraOptions, ...ICON_NAMES],
  }
}

/**
 * Spied handlers for the given emits so they show in the Actions panel.
 *
 * @example args: { ...emitsArgs('close', 'confirm', 'update:modelValue') }
 *          // → { onClose: fn(), onConfirm: fn(), 'onUpdate:modelValue': fn() }
 */
export function emitsArgs(...events: string[]): Record<string, ReturnType<typeof fn>> {
  return Object.fromEntries(
    events.map((event) => [`on${event.charAt(0).toUpperCase()}${event.slice(1)}`, fn()])
  )
}

/**
 * Render function for v-model components: the value typed in the component is
 * written back to the story args, so the Controls panel stays in sync (and
 * the `update:<prop>` event is still logged in the Actions panel when the
 * story declares it with `emitsArgs`).
 *
 * @example
 *   const meta = { component: TextInput, render: vModelRender(TextInput), args: { modelValue: '' } }
 *   // for named models: render: vModelRender(ImageEditor, 'picture')
 */
export function vModelRender(component: Component, prop = 'modelValue') {
  const event = `onUpdate:${prop}`
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (args: Record<string, any>) => {
    const [, updateArgs] = useArgs()
    return {
      components: { StoryComponent: component },
      setup() {
        // the spied handler (if any) is called by our listener, not bound twice
        const bound = computed(() => {
          const { [event]: _spy, ...rest } = args
          return rest
        })
        const listeners = {
          // v-on object syntax takes bare event names (no `on` prefix)
          [`update:${prop}`]: (value: unknown) => {
            args[event]?.(value)
            updateArgs({ [prop]: value })
          },
        }
        return { bound, listeners }
      },
      template: '<StoryComponent v-bind="bound" v-on="listeners" />',
    }
  }
}
