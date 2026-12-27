<template>
  <div class="body">
    <div
      style="
        display: flex;
        flex-direction: column;
        justify-content: space-around;
        row-gap: 20px;
      "
    >
      <span> Произошла ошибка сервера </span>
      <span>Обратитесь к администратору </span>
    </div>
  </div>
</template>

<script>
export default {
  mounted() {
    document.title = `Ошибка сервера`;
  },
};
</script>

<style scoped>
.body {
  background-image: url('@/components/images/error.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  padding: 1vw;
  display: flex;
  flex-direction: column;
  justify-content: space-around;

  & span {
    font-size: var(--dl-app-header-font-size);
    color: var(--dl-app-cp-red);
    font-weight: bold;
  }
}
</style>
