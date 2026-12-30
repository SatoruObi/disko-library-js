<template>
  <button
    :class="variant"
    @click="$emit('clicked')"
    :disabled="disabled"
  >
    <slot></slot>
  </button>
</template>

<script>
export default {
  props: {
    variant: {
      type: String,
      default: 'common',
      validator(value, props) {
        return ['common', 'medium', 'big', 'auto'].includes(
          value
        );
      },
    },
    disabled: { type: Boolean, default: false },
  },
  emits: ['clicked'],
};
</script>

<style scoped>
button {
  border-style: outset;

  border-color: var(--dl-app-cp-seawave-30);
  background-color: var(--dl-app-cp-seawave-30);
  color: var(--dl-app-cp-blue-90);
}

button:active {
  transition: transform 0.05s ease;

  transform: translateY(1px) scale(0.99);
  filter: brightness(0.9);
}

.common {
  border-radius: 2px;
  border-width: 2px;

  font-size: var(--dl-app-delault-font-size);
  padding: 2px;
}

.big {
  border-radius: 3px;
  border-width: 3px;

  font-size: var(--dl-aut-big-button-font-size);
  padding: 6px;
}

.medium {
  border-radius: 2px;
  border-width: 2px;

  font-size: var(--dl-app-medium-button-font-size);
  padding: 4px;
}
</style>
