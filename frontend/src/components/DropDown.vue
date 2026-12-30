<template>
  <div class="base" :sel="anyChoosed">
    <button @click="opened = !opened" type="button">
      <slot></slot>
    </button>

    <div
      v-if="opened === true"
      class="conteiner"
      ref="cont"
    >
      <div
        v-for="item in items"
        :key="item.id"
        :ref="item.id"
      >
        <label style="flex-grow: 1; padding: 2px 5px"
          ><input
            type="checkbox"
            style="margin-right: 3px"
            @change="
              onChoise($event, item.id);
              $refs.cont.focus();
            "
            :checked="selected[item.id]"
          />{{ item.value }}</label
        >
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    items: {
      type: Array,
      required: true,
      default() {
        return [];
      },
    },
    back_color: {
      type: String,
      default: 'white',
    },
    font_size: {
      type: String,
      default: '12pt',
    },
    font_color: {
      type: String,
      default: 'black',
    },
  },

  data() {
    return {
      opened: false,
      selected: {},
    };
  },

  mounted() {
    this.opened = false;
  },

  methods: {
    onChoise(event, i) {
      if (event.target.checked) this.selected[i] = true;
      else delete this.selected[i];
    },
  },
  computed: {
    anyChoosed() {
      return Object.keys(this.selected).length > 0;
    },
  },
};
</script>

<style scoped>
.base {
  display: flex;
  width: fit-content;
  min-height: 12pt;
  background-color: v-bind(back_color);
  border: 4px solid red;
  border-radius: 4px;
  font-size: v-bind(font_size);
  color: v-bind(font_color);
  position: relative;

  & button {
    background-color: #ffffff00;
    border: 0px;
    font-size: v-bind(font_size);
    padding: 2px;
  }

  & button:active {
    transition: transform 0.05s ease;

    transform: scale(0.99);
    filter: brightness(0.9);
  }
}

[sel='true'] {
  border-color: green;
}

@keyframes slide-down {
  from {
    opacity: 0;
    transform: translateY(calc(100% - 6px));
  }
  to {
    opacity: 1;
    transform: translateY(calc(100% + 2px));
  }
}

.conteiner {
  position: absolute;
  bottom: 0;
  left: 0;

  height: 5em;
  overflow-y: auto;

  transform: translateY(calc(100% + 2px));

  animation: slide-down 0.4s ease-in-out;

  display: flex;
  width: max-content;
  flex-direction: column;
  min-height: 12pt;
  row-gap: 2px;
  background-color: v-bind(back_color);
  border: 1.5px solid black;
  border-radius: 4px;
  font-size: v-bind(font_size);
  padding: 3px;

  & > div {
    display: flex;
    border: 1px solid black;
  }
}
</style>
