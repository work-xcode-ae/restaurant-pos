<template>
  <Header />

  <main class="min-h-[calc(100vh-4rem)] bg-gray-50">
    <router-view />
  </main>
</template>

<script>
import Header from "./components/Header.vue";

export default {
  name: "App",

  components: {
    Header,
  },
};
</script>