import { usePagination, type Pagination } from '~/composables/usePagination'

/**
 * A real `usePagination` instance driven by a static result, so pagination
 * components are fully interactive (prev/next/setPage update `current`).
 *
 * Call it inside a story `render()`/`setup()` (it uses watchers).
 *
 * @example
 *   render: (args) => ({
 *     components: { PaginationButtonsV2 },
 *     setup: () => ({ args, pagination: storyPagination({ total: 12 }) }),
 *     template: '<PaginationButtonsV2 v-bind="args" :pagination="pagination" />',
 *   })
 */
export function storyPagination({
  total = 10,
  current = 1,
  limit = 10,
}: { total?: number; current?: number; limit?: number } = {}): Pagination {
  const results = ref({
    count: total * limit,
    total_page: total,
    current_page: current,
    results: [],
  })
  return usePagination(results, { limit })
}
