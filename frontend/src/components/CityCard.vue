<template>
  <div class="card">
    <div class="card-header">
      <h2>{{ cardname?.basename }}</h2>

      <select
        class="places"
        v-if="cardname?.subnames.length > 1 ?? false"
        v-model="houseid"
        id="cities"
      >
        <option
          v-for="elem in cardname?.subnames ?? []"
          :value="elem.id"
        >
          {{ elem.name }}
        </option>
      </select>
    </div>

    <div class="info-grid">
      <span class="films"
        >Фильмы: <b>{{ cur_films }}</b></span
      >
      <span class="cartoons"
        >Мультики: <b>{{ cur_cartoons }}</b></span
      >
      <span class="total"
        >Всего: <b>{{ cur_films + cur_cartoons }}</b></span
      >
    </div>

    <BaseButton
      variant="big"
      @clicked="$emit('lookup', houseid)"
      style="margin: 20px 0"
      >Посмотреть</BaseButton
    >
    <BaseButton
      variant="big"
      @clicked="$emit('add', houseid)"
      style="margin: 10px 0"
      >Добавить</BaseButton
    >
    <BaseButton
      variant="big"
      @clicked="$emit('move', houseid)"
      style="margin: 20px 0"
      >Переместить</BaseButton
    >
  </div>
</template>

<script>
import BaseButton from './BaseButton.vue';

export class Info {
  films = 0;
  cartoons = 0;
  constructor(f, c) {
    this.films = f;
    this.cartoons = c;
  }
}

export class CardName {
  basename = '';

  subnames = [];

  constructor(name = '', subs = []) {
    this.basename = name;
    if (subs.length > 0) {
      subs.forEach((element) => {
        this.subnames.push({
          id: element.id,
          name: element.name,
          info: element.info,
        });
      });
    }
  }
  // static from(other) {return new}
}

export default {
  components: {
    BaseButton,
  },
  props: {
    cardname: {
      type: [CardName, Object],
      required: true,
    },
  },
  emits: {
    lookup: (id) => {
      return Number.isInteger(id) || id === undefined;
    },
    add: (id) => {
      return Number.isInteger(id) || id === undefined;
    },
    move: (id) => {
      return Number.isInteger(id) || id === undefined;
    },
  },
  data() {
    return {
      houseid: 0,
    };
  },
  mounted() {
    this.houseid = this.cardname.subnames[0].id;
  },
  computed: {
    cur_films() {
      return (
        this.cardname?.subnames.find(
          (h) => h.id === this.houseid
        )?.info.films ?? 0
      );
    },
    cur_cartoons() {
      return (
        this.cardname?.subnames.find(
          (h) => h.id === this.houseid
        )?.info.cartoons ?? 0
      );
    },
  },
};
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  width: clamp(270px, 35vw, 380px);
  padding: 20px;
  border: 6px solid var(--dl-app-cp-seawave-70);
  border-radius: 40px;

  background-color: var(--dl-app-cp-blue-10);

  & .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    border-bottom: 5px solid var(--dl-app-cp-seawave-70);

    & h2 {
      font-size: var(--dl-app-header2-font-size);
      padding-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
    }

    & .places {
      font-size: var(--dl-app-dopinfo-font-size);
      flex: 1;
      min-width: 30%;
    }
  }

  & .info-grid {
    display: grid;
    grid-template:
      'films cartoons'
      'total total';
    margin: 20px 0px 0px 0px;
    padding: 2px;
    border: 2px solid var(--dl-app-cp-seawave-70);
    column-gap: 4px;

    font-size: var(--dl-app-dopinfo-font-size);

    & .films {
      grid-area: films;
    }

    & .cartoons {
      grid-area: cartoons;
    }
    & .total {
      grid-area: total;
      justify-self: center;
    }
  }
}
</style>
