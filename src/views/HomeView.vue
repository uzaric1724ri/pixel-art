<script setup lang="ts">

</script>

<template>
  <div class="home">
    <h1>Pixel Art</h1>
    <p class="lead">
      Crtajte piksel po piksel, zajedno sa drugim korisnicima, i delite
      svoje radove u javnoj galeriji.
    </p>
    <div class="actions">
      <RouterLink to="/new" class="btn primary">Počni da crtaš</RouterLink>
      <RouterLink to="/gallery" class="btn">Pogledaj galeriju</RouterLink>

    </div>
  </div>
</template>

<style scoped>
.home {
  max-width: 600px;
  margin: 60px auto;
  text-align: center;
}
.lead {
  font-size: 1.2rem;
  color: #555;
  margin: 16px 0 32px;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}
.btn {
  padding: 10px 20px;
  border: 1px solid #222;
  border-radius: 6px;
  color: #222;
  text-decoration: none;
}
.btn.primary {
  background: #222;
  color: #fff;
}


</style>