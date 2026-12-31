<template>
  <div class="body">
    <h1>Добавление контента</h1>
    <div class="main-window">
      <form @submit.prevent="">
        <select
          v-model="content_type"
          ref="content"
          required
          @change="
            $refs.content.style['border-color'] = 'green'
          "
        >
          <option :value="undefined" disabled>
            Выберите тип
          </option>
          <option
            v-for="(val, key) in content_list"
            :value="key"
            :key="key"
          >
            {{ val }}
          </option>
        </select>

        <div class="year-country">
          <drop-down
            ref="country"
            :items="
              countries_list.map((element) => {
                return {
                  id: element.c_id,
                  value: element.c_name,
                };
              })
            "
            font_size="var(--dl-app-delault-font-size)"
            >Выбор страны</drop-down
          >

          <label>
            <span ref="year1">Год:</span>
            <input
              ref="year2"
              type="number"
              required
              v-model="year"
              @change="checkYear"
              @input="checkYear"
            />
          </label>
        </div>

        <label
          ><span>Название:</span>
          <input
            ref="name"
            class="name"
            v-model="name"
            placeholder="Введите название"
            @input="
              $refs.name.style['border-color'] = 'black'
            "
          />
        </label>

        <div class="location">
          <span>Местонахождение:</span>
          <select
            v-model="place_id"
            @change="
              placeChanged();
              this.$refs.place.style['border-color'] =
                'green';
            "
            ref="place"
          >
            <option :value="undefined" disabled>
              Выберете город
            </option>

            <option
              v-for="(place, pid) in places_list"
              :key="pid"
              :value="pid"
            >
              {{ place.place_name ?? 'Облако' }}
            </option>
          </select>

          <select
            v-if="place_id != 0 && place_id != undefined"
            v-model="house_id"
            ref="house"
            @change="
              $refs.house.style['border-color'] = 'green'
            "
          >
            <option
              v-for="val in places_list[place_id]?.houses"
              :value="val.h_id"
              :key="val.h_id"
            >
              {{ val.h_name }}
            </option>
          </select>
        </div>
        <div>
          <label style="display: flex; width: fit-content">
            <input
              type="checkbox"
              v-model="new_disk"
              style="width: 0.7em"
              :disabled="films.length > 1"
            />
            <span style="padding-left: 20px"
              >1 диск - 1 фильм</span
            >
          </label>

          <div
            v-if="!new_disk && films.length > 0"
            class="disk-info"
          >
            <span> Текущее содержимое диска</span>
            <div class="table-around">
              <table>
                <thead>
                  <tr>
                    <th>Название фильма</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="film in films">
                    <td>{{ film.name }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <label class="comment"
          ><span>Комментарий:</span>
          <textarea
            maxlength="50"
            rows="1"
            @input="onGrow"
            v-model="comment"
          />
        </label>
      </form>
      <base-button
        v-if="!new_disk"
        @clicked="sendInfo(false)"
        >Добавить в Диск</base-button
      >
    </div>

    <div class="buttons-cont">
      <base-button @clicked="sendInfo(true)"
        >Отправить</base-button
      >
      <base-button @clicked="saveInfo">Назад</base-button>
    </div>
    <ExistFilmModWind
      maintext="Такой фильм уже существует. Хотите добавить?"
      :show="show_modal1"
      @ok="
        show_modal1 = false;
        addToDisk();
      "
      @no="
        show_modal1 = false;
        reset();
      "
    />
  </div>
</template>

<script>
import DropDown from '@/components/DropDown.vue';
import BaseButton from '@/components/BaseButton.vue';
import ExistFilmModWind from '@/components/ExistFilmModWind.vue';
import router from '@/router/router';

export default {
  components: {
    DropDown,
    BaseButton,
    ExistFilmModWind,
  },
  data() {
    return {
      content_list: {},
      content_type: undefined,
      countries_list: [],
      places_list: {},
      place_id: undefined,
      house_id: undefined,
      year: '',
      new_disk: true,
      films: [],
      name: '',
      show_modal1: false,
      comment: '',
    };
  },
  async created() {
    try {
      const response = await fetch('/api/film');

      if (!response.ok) throw 'error';

      const data = await response.json();

      data.content.forEach((element) => {
        this.content_list[element.t_id] = element.t_name;
      });

      this.countries_list = data.countries;

      data.houses.forEach((element) => {
        this.places_list[element.p_id ?? 0] = {
          place_name: element.p_name,
          houses: element.houses,
        };
      });
      if (this.$route.params.place === '') return;

      if (this.$route.params.place === 'cloud') {
        this.house_id = 0;
        this.place_id = 0;
      } else {
        let end = false;
        for (const [key, val] of Object.entries(
          this.places_list
        )) {
          if (end) break;
          for (const house of val.houses)
            if (house.h_id == this.$route.params.place) {
              this.place_id = key;
              this.house_id = house.h_id;
              end = true;
              break;
            }
        }
      }
    } catch {
      this.$router.push('/error');
    }
  },
  mounted() {
    window.addEventListener('resize', this.onResize);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onResize);
  },
  methods: {
    checkYear() {
      if (this.year === '') {
        this.$refs.year1.style['border-color'] = 'black';
        this.$refs.year2.style['border-color'] = 'black';
        return false;
      } else if (
        this.year < 1900 ||
        this.year > new Date().getFullYear()
      ) {
        this.$refs.year1.style['border-color'] = 'red';
        this.$refs.year2.style['border-color'] = 'red';
        return false;
      } else {
        this.$refs.year1.style['border-color'] = 'black';
        this.$refs.year2.style['border-color'] = 'black';
        return true;
      }
    },
    checkValues() {
      let gas = true;
      if (this.content_type === undefined) {
        gas = false;
        this.$refs.content.style['border-color'] = 'red';
      } else {
        this.$refs.content.style['border-color'] = 'green';
      }

      if (!this.checkYear()) {
        gas = false;
        this.$refs.year1.style['border-color'] = 'red';
        this.$refs.year2.style['border-color'] = 'red';
      } else {
        this.$refs.year1.style['border-color'] = 'green';
        this.$refs.year2.style['border-color'] = 'green';
      }

      if (this.name === '') {
        gas = false;
        this.$refs.name.style['border-color'] = 'red';
      } else {
        this.$refs.name.style['border-color'] = 'green';
      }

      if (this.place_id === undefined) {
        gas = false;
        this.$refs.place.style['border-color'] = 'red';
      } else {
        this.$refs.place.style['border-color'] = 'green';
      }

      if (this.house_id === undefined) {
        gas = false;
        if (this.$refs.house != undefined)
          this.$refs.house.style['border-color'] = 'red';
      } else {
        if (this.$refs.house != undefined)
          this.$refs.house.style['border-color'] = 'green';
      }

      if (
        Object.keys(this.$refs.country.selected).length ===
        0
      )
        gas = false;
      return gas;
    },
    onGrow(e) {
      let el = e.target;
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 4 + 'px';
    },
    placeChanged() {
      this.house_id = undefined;
      if (
        this.places_list[this.place_id]?.houses.length === 1
      )
        this.house_id =
          this.places_list[this.place_id].houses[0].h_id;
    },
    reset() {
      this.name = '';
      this.year = '';
      this.$refs.country.selected = {};
      this.$refs.content.style['border-color'] = 'black';

      this.$refs.year1.style['border-color'] = 'black';
      this.$refs.year2.style['border-color'] = 'black';
      this.$refs.name.style['border-color'] = 'black';
      this.$refs.place.style['border-color'] = 'black';
      if (this.$refs.house != undefined)
        this.$refs.house.style['border-color'] = 'black';
    },
    async sendInfo(saving) {
      if (!saving) {
        if (this.checkValues()) {
          const response = await fetch('/api/film', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-request-type': 'check',
            },
            body: JSON.stringify({ name: this.name }),
          });

          if (!response.ok)
            return this.$router.push('/error');

          if (response.status === 200) {
            this.show_modal1 = true;
          } else this.addToDisk();
        }
      } else {
        console.log(this.checkValues());

        if (!this.checkValues() && this.films.length === 0)
          return;

        let send_body = {
          disk: {
            comment: this.comment,
            house: this.house_id,
          },
          films: [],
        };

        this.films.forEach((element) => {
          send_body.films.push(element);
        });

        if (this.checkValues()) {
          send_body.films.push({
            name: this.name,
            year: this.year,
            t_id: this.content_type,
            countries: Object.keys(
              this.$refs.country.selected
            ),
          });
        }

        const response = await fetch('/api/film', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-request-type': 'add',
          },
          body: JSON.stringify(send_body),
        });

        console.log(response.status);

        this.reset();
        this.films = [];
        this.comment = '';
      }
    },
    addToDisk() {
      this.films.push({
        name: this.name,
        year: this.year,
        t_id: this.content_type,
        countries: Object.keys(this.$refs.country.selected),
      });
      this.reset();
    },
    saveInfo() {
      router.push('/');
    },
  },
  computed: {
    isNarrow() {
      return this.window_width < 450 ? 'column' : 'row';
    },
  },
};
</script>

<style scoped>
div.body {
  background-image: url('@/components/images/newfilm.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  padding: 1vw;
}
</style>

<style scoped src="@/styles/newfilm.css"></style>
