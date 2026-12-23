<template>
  <div
    class="main-container relative flex flex-col md:flex-row-reverse w-full min-h-screen md:h-screen md:overflow-hidden m-0 p-0 bg-login"
  >
    <div class="absolute top-4 right-4 z-50 flex items-center gap-2">
      <ThemeSwitcher />
      <LanguageSwitcher />
    </div>

    <OauthLogin />

    <LandingAnimatedChat />
  </div>
</template>

<script lang="ts" setup>
const { t } = useI18n()

useHead({ title: () => t('page_titles.login') })
</script>

<style>
/* Both halves of the page cover it with their own dotted background */
.bg-login {
  background-color: rgb(var(--comic-bg));
  color: rgb(var(--comic-ink));
  -webkit-font-smoothing: antialiased;
}
</style>
