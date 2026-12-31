<script>
import { useHead } from '@unhead/vue';
import CityCard from '@/components/CityCard.vue';
import { Info, CardName } from '@/components/CityCard.vue';
import router from '@/router/router';

export default {
  components: { CityCard },
  data() {
    return {
      dbcardinfo: [],
      loading: true,
    };
  },
  methods: {
    goToLook(id) {
      router.push(`/library/${id}`);
    },
    goToAdd(id) {
      if (id === 'total') router.push('/newfilm');
      else router.push(`/newfilm/${id}`);
    },
    goToMove(id) {
      console.log(`изменяем в ${id}`);
    },
  },
  computed: {
    isLoading() {
      return this.dbcardinfo.length === 0;
    },
  },
  async created() {
    try {
      const response = await fetch('/api/places');

      if (response.status === 500)
        console.log(
          'Не получилось запросить информацию с сервера'
        );

      let data = (await response.json()).body;
      console.log(data);

      this.dbcardinfo.push(
        new CardName('Всего', [
          {
            id: 'all',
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
            id: 'cloud',
            name: 'cloud',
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
        @lookup="goToLook"
        @add="goToAdd"
      ></CityCard>
    </div>
  </div>
</template>
