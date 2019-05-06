<template>
  <div class="container">
    <div class="card">
      dis a worksheet
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import worksheetsService from '@/services/worksheetsService';

@Component({})
export default class Worksheet extends Vue {
  public async mounted() {
    const {
      moduleId,
      worksheetId,
    } = this.$route.params;

    const worksheet = await worksheetsService.getById(
      Number(moduleId),
      Number(worksheetId));

    console.log(worksheet);
  }
}
</script>


<style lang="scss">
@import '../assets/style.scss';
</style>
