type Options = {
  autoFusion?: boolean
}

export const defineTempoaryModel = <T>(model: Ref<T>, options: Options = { autoFusion: true }) => {
  const temp = ref(model.value)

  watch(
    () => model.value,
    () => {
      temp.value = model.value
    },
    { immediate: true }
  )

  const fusion = (val?: T) => {
    if (val !== undefined) {
      temp.value = val
    }
    console.log(val, temp.value)
    model.value = temp.value
  }

  console.log(options, model)
  if (options.autoFusion) {
    return {
      model,
      fusion,
    }
  }

  return {
    model: temp,
    fusion,
  }
}
