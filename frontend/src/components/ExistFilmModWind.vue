<template>
  <Teleport to="body">
    <Transition name="modal">
      <div class="modalka" v-if="show">
        <div class="info">
          <span class="text">{{ maintext }}</span>
          <div class="buttons">
            <base-button @clicked="$emit('ok')">{{
              oktext
            }}</base-button>
            <base-button @clicked="$emit('no')">{{
              notext
            }}</base-button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import BaseButton from './BaseButton.vue';
export default {
  components: {
    BaseButton,
  },
  props: {
    maintext: {
      type: String,
      required: true,
      default: '',
    },
    oktext: {
      type: String,
      default: 'Да',
    },
    notext: {
      type: String,
      default: 'Нет',
    },
    show: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  emits: ['ok', 'no'],
};
</script>

<style scoped>
.modalka {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: var(--dl-aut-big-button-font-size);

  & .info {
    width: max(30vh, 40vw);
    height: min(30vh, 40vw);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    background-color: var(--dl-app-cp-blue-op-0);
    border-radius: calc(3 * max(1vw, 1vh));
    border: 3px solid;
    border-color: var(--dl-app-cp-dark-green-70);
    row-gap: 10%;

    & .buttons {
      width: 100%;
      display: flex;
      column-gap: 20%;
      justify-content: center;
      flex-direction: row;
    }

    & .text {
      text-align: center;
    }
  }

  & * {
    color: var(--dl-app-cp-white);
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
