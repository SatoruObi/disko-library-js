<template>
  <div class="body">
    <div v-if="total != null" class="fixed-height">
      <h1>Фильмотека: {{ house_name }}</h1>

      <div v-if="info.length > 0" class="film-content">
        <film-info
          v-for="film in info"
          :info="film.data"
          :id="film.id"
          @tochange="
            changeid = film.id;
            old_name = film.data.name;
            show_modal1 = true;
          "
        ></film-info>
      </div>
    </div>
    <div v-if="total != null" class="buttons-info">
      <base-button @clicked="$router.push('/')">
        Назад</base-button
      >
      <div v-if="max_page" class="page-info">
        <span class="pages"
          >Страница {{ cur_page }} из {{ max_page }}</span
        >
      </div>
      <base-button
        v-if="cur_page != 1"
        variant="big"
        style="padding: 0px 10px"
        @clicked="
          cur_page--;
          find_info();
        "
        >←
      </base-button>
      <base-button
        v-if="cur_page != max_page"
        variant="big"
        style="padding: 0px 10px"
        @clicked="
          cur_page++;
          find_info();
        "
      >
        →</base-button
      >
    </div>
    <div v-if="total === null" class="fixed-height">
      <h1>Фильмотека: {{ house_name }}</h1>
      <span class="message">Тут пока ничего нет</span>
    </div>
  </div>
  <default-modal
    :show="show_modal1"
    @ok="
      changeInfo();
      show_modal1 = false;
    "
    @no="
      old_name = new_name = '';
      show_modal1 = false;
    "
    ><span change>Изменить фильм</span>
    <span class="old-name" change> {{ old_name }}</span>
    <div class="film" change>
      <div class="new-name">
        <span>Новое название</span>
        <input type="text" v-model="new_name" />
      </div>
    </div>
  </default-modal>
</template>

<script>
import FilmInfo, {
  ContentInfo,
} from '@/components/FilmInfo.vue';
import BaseButton from '@/components/BaseButton.vue';
import DefaultModal from '@/components/DefaultModal.vue';

export default {
  components: {
    FilmInfo,
    BaseButton,
    DefaultModal,
  },
  data() {
    return {
      house_id: undefined,
      error_flag: false,
      house_name: '',

      info: [],
      max_page: 0,
      cur_page: 0,
      total: 0,

      show_modal1: false,
      new_name: '',
      old_name: '',
      changeid: undefined,
    };
  },
  async created() {
    // Обновление имени + проверка на место, в которое хотим посмотреть
    let place = '';
    console.log(this.$route.params);

    {
      if (this.$route.params.place === 'all') {
        this.house_name = 'Общее хранилище';
        this.house_id = 'all';
        place = 'all';
      } else if (this.$route.params.place === 'cloud') {
        this.house_name = 'Облачное хранилище';
        this.house_id = 'cloud';
        place = 'cloud';
      } else {
        const result = await fetch(
          `/api/library/?id=${this.$route.params.place}`,
          {
            headers: { 'x-request-type': 'find-house' },
          }
        );

        if (result.status === 400) {
          this.error_flag = true;
          return;
        }

        const data = await result.json();

        if (data.short != undefined) {
          this.house_id = this.$route.params.place;
          place = data.short;
        } else {
          this.house_id = data.id;
          place = this.$route.params.place;
        }

        this.house_name = data.name;
      }
      document.title = `Фильмотека: ${this.house_name}`;
    }
    // Запрос кол-ва записей + установка страниц
    {
      if (['cloud', 'all'].includes(this.house_id)) {
        const response = await fetch('/api/library', {
          headers: {
            'x-request-type': 'total-number',
            'x-house-type': this.house_id,
          },
        });

        const data = await response.json();
        this.max_page = data.totalPages;
        this.total = data.total;
      } else {
        const response = await fetch(
          `/api/library/?h_id=${this.house_id}`,
          {
            headers: {
              'x-request-type': 'total-number',
              'x-house-type': 'house',
            },
          }
        );

        const data = await response.json();

        this.max_page = data.totalPages;
        this.total = data.total;
      }
    }

    if (this.$route.params.page === '') this.cur_page = 1;
    else {
      if (
        this.$route.params.page < 1 ||
        this.$route.params.page > this.max_page
      )
        this.cur_page = 1;
      else this.cur_page = this.$route.params.page;
    }

    this.$router.replace(
      `/library/${place}/${this.cur_page}`
    );
    this.$route.params.place = place;
    if (this.max_page > 0) this.find_info();
  },

  mounted() {},
  methods: {
    async find_info() {
      this.$router.replace(
        `/library/${this.$route.params.place}/${this.cur_page}`
      );
      this.info = [];

      if (['all', 'cloud'].includes(this.house_id)) {
        const response = await fetch(
          `/api/library?page=${this.cur_page}`,
          {
            headers: {
              'x-request-type': 'library-info',
              'x-house-type': this.house_id,
            },
          }
        );

        if (!response.ok) {
          this.error_flag = true;
          return;
        }

        const data = await response.json();
        console.log(data);

        data.result.forEach((element) => {
          this.info.push({
            id: element.id,
            data: new ContentInfo(
              element.name,
              element.type_id,
              element.type_name,
              element.country,
              element.year,
              element.house
            ),
          });
        });
      } else {
        const response = await fetch(
          `/api/library?page=${this.cur_page}&h_id=${this.house_id}`,
          {
            headers: {
              'x-request-type': 'library-info',
              'x-house-type': 'house',
            },
          }
        );

        if (!response.ok) {
          this.error_flag = true;
          return;
        }

        const data = await response.json();
        console.log(data);

        data.result.forEach((element) => {
          this.info.push({
            id: element.id,
            data: new ContentInfo(
              element.name,
              element.type_id,
              element.type_name,
              element.country,
              element.year,
              element.house
            ),
          });
        });
      }
    },
    async changeInfo() {
      const response = await fetch(
        `/api/library/?id=${this.changeid}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },

          body: JSON.stringify({ name: this.new_name }),
        }
      );
      this.new_name = '';
      this.find_info();
    },
  },
};
</script>

<style scoped src="@/styles/library.css"></style>

<style scoped>
div.body {
  background-image: url('@/components/images/library.jpeg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  padding: 1vw;
}
</style>
