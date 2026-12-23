<script>
import { useHead } from '@unhead/vue';
import CityCard from '@/components/CityCard.vue';
import { Info, CardName } from '@/components/CityCard.vue';

export default {
  components: { CityCard },
  data() {
    return {
      dbcardinfo: [],
      loading: true,
    };
  },
  methods: {
    goToAuth() {
      this.$router.push('/auth');
    },
    goToLook(id, lookinhouse = true) {
      console.log(`ищем в ${id}`);
    },
    goToAdd(id, addtohouse = true) {
      console.log(`добавляем в ${id}`);
    },
    goToMove(id, movefromhouse = true) {
      console.log(`изменяем в ${id}`);
    },
  },
  computed: {
    isLoading() {
      console.log(this.dbcardinfo);
      return this.dbcardinfo.length === 0;
    },
  },
  async beforeMount() {
    try {
      const response = await fetch('/api/places');

      if (response.status === 500)
        console.log(
          'Не получилось запросить информацию с сервера'
        );

      let data = (await response.json()).body;
      console.log(1);

      this.dbcardinfo.push(
        new CardName('Всего', [
          {
            id: -1,
            name: 'total',
            info: new Info(
              data.total[0].counter,
              data.total[1].counter
            ),
          },
        ])
      );

      data.houses.forEach((element) => {
        this.dbcardinfo.push(
          new CardName(
            element.p_name,
            element.houses.map((helem) => {
              return {
                id: helem.h_id,
                name: helem.h_name,
                info: new Info(
                  helem.content_type[0].amount,
                  helem.content_type[1].amount
                ),
              };
            })
          )
        );
      });

      this.dbcardinfo.push(
        new CardName('В облаке', [
          {
            id: 0,
            name: 'total',
            info: new Info(
              data.cloud[0].counter,
              data.cloud[1].counter
            ),
          },
        ])
      );
    } catch {
      console.log(
        'Не получилось запросить информацию с сервера'
      );
    }
  },
  mounted() {
    useHead({ title: 'Начальная страница' });
  },
};
</script>

<style scoped src="@/styles/home.css"></style>

<style scoped>
div.body {
  background-image: url('@/components/images/mainscreen.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  padding: 1vw;
}
</style>

<template>
  <div class="body">
    <h1>Главное меню</h1>
    <div v-if="!isLoading" class="card-container">
      <CityCard
        v-for="elem in dbcardinfo"
        :cardname="elem"
      ></CityCard>
      <!-- {{ dbcardinfo[0] }} -->
      <!-- <CityCard :cardname="dbcardinfo[0]"></CityCard> -->
      <!-- <CityCard
        :cardname="cards"
        :info="inf"
        @lookup="goToLook"
        @add="goToAdd"
        @move="goToMove"
      ></CityCard>
      <CityCard
        :cardname="totel"
        :info="inf"
        @lookup="
          () => {
            goToLook(-1, false);
          }
        "
        @add="
          () => {
            goToAdd(-1, false);
          }
        "
        @move="
          () => {
            goToMove(-1, false);
          }
        "
      ></CityCard> -->
    </div>
  </div>
</template>
