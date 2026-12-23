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
        return ['common', 'big'].includes(value);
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

  font-size: clamp(15px, 1vw, 30px);
  padding: 2px;
}

.big {
  border-radius: 3px;
  border-width: 2px;

  font-size: clamp(15px, 2vw, 30px);
  padding: 4px;
}
</style>
