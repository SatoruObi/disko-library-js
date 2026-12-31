<template>
  <div class="film-cont">
    <div
      style="
        display: flex;
        align-self: stretch;
        align-items: center;
        min-width: max(100px, 30%);
        max-width: max(100px, 30%);
        justify-content: stretch;
        flex-grow: 0;
      "
    >
      <span class="name">{{ info.name }}</span>
    </div>

    <div class="info">
      <span class="content-type">{{
        info.content.name
      }}</span>

      <div class="countries">
        <div class="country" v-for="c in info.country">
          {{ c }}
        </div>
      </div>

      <span class="year">{{ info.year }}</span>

      <div v-if="info.places.length > 0" class="places">
        <div class="place" v-for="p in info.places">
          {{ p.name }}
        </div>
      </div>
    </div>

    <base-button
      variant="medium"
      style="flex-grow: 0"
      @clicked="$emit('tochange')"
      >Изменить</base-button
    >
  </div>
</template>

<script>
import BaseButton from '@/components/BaseButton.vue';

export class ContentInfo {
  name = '';
  content = { id: 0, name: '' };
  country = [];
  year = '';
  places = [];

  constructor(
    n = '',
    c_id = 0,
    c_n = '',
    cou = [],
    y = '',
    p = []
  ) {
    this.name = n;
    this.content.id = c_id;
    this.content.name = c_n;
    this.year = y;

    cou.forEach((elem) => {
      this.country.push(elem);
    });
    p.forEach((elem) => {
      this.places.push({
        id: elem.id,
        name: elem.name,
      });
    });
  }
}

export default {
  components: {
    BaseButton,
  },
  props: {
    info: {
      type: Object,
      required: true,
      default() {
        return new ContentInfo('', 0, '', [], '', []);
      },
    },
  },
  emits: ['tochange'],
};
</script>

<style scoped>
.film-cont {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: space-between;
  align-items: center;
  column-gap: 10px;

  background-color: var(--dl-app-cp-blue-20);

  border-radius: 10px;
  border: 5px solid var(--dl-app-cp-blue-10);

  padding: 10px 5px;
  font-size: var(--dl-app-delault-font-size);
  color: var(--dl-app-cp-blue-90);

  & .name {
    word-break: break-all;
    flex-grow: 1;
  }
  & .info {
    display: flex;
    flex-direction: row;
    flex-grow: 1;
    flex-wrap: wrap;
    justify-content: space-between;
    word-break: break-all;
    align-items: center;
    column-gap: 5px;
  }
}
</style>
