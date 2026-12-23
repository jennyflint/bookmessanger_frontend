<template>
  <header v-if="userStore.isAuthenticated" class="app-header w-full bg-white dark:bg-slate-900 border-b border-comic-ink/20 px-4 sm:px-6 py-3 sticky top-0 z-40 select-none">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      
      <div class="flex items-center gap-2">
        <nuxt-link :to="localePath('/dashboard')" class="logo-text font-bold text-[16px] sm:text-[18px] tracking-tight text-comic-ink">
          {{ config.public.appName || 'BookChat' }}
        </nuxt-link>
        <BetaButtonComponent class="hidden md:flex" @click="isBetaOpen = true" />
      </div>

      <div class="flex items-center gap-2 sm:gap-4">
        <ThemeSwitcher />
        <LanguageSwitcher />

        <span
          v-if="userStore.user"
          class="user-email text-[14px] text-comic-ink/70 hidden lg:inline-block max-w-[240px] truncate"
          :title="userStore.user.email"
        >
          {{ userStore.user.email }}
        </span>

        <button
          class="logout-btn flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-[14px] font-medium text-[#ff6b6b] hover:bg-[#ff6b6b]/5 transition-colors disabled:opacity-60"
          :disabled="isLoggingOut"
          :aria-label="$t('auth.logout')"
          @click="handleLogout">
          <svg
            class="w-[22px] h-[22px] sm:w-4 sm:h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span class="hidden sm:inline">{{ $t('auth.logout') }}</span>
        </button>
      </div>

    </div>

    <!-- On phones there is no room next to the name: the button gets its own row under the header -->
    <div class="md:hidden relative flex justify-center -mx-4 sm:-mx-6 -mb-3 mt-3 px-4 py-2 border-t border-comic-ink/10">
      <div v-if="isBookModelPage" class="absolute inset-y-0 left-4 sm:left-6 flex items-center">
        <NavigationBackComponent />
      </div>
      <BetaButtonComponent @click="isBetaOpen = true" />
    </div>

    <ModalBetaFeedbackComponent v-model="isBetaOpen" />
  </header>
</template>

<script lang="ts" setup>
import { useUserStore } from '~/stores/user'

const config = useRuntimeConfig()
const userStore = useUserStore()
const localePath = useLocalePath()
const auth = useAuth()

const isLoggingOut = ref(false)
const isBetaOpen = ref(false)

const route = useRoute()
const getRouteBaseName = useRouteBaseName()
// On phones the back button of this page sits in the header row, next to the Beta button
const isBookModelPage = computed(() => getRouteBaseName(route) === 'book-model-id')

// Revokes the refresh token, clears the cookies, the stores and the socket, then opens the login page
const handleLogout = async (): Promise<void> => {
  if (isLoggingOut.value) return
  isLoggingOut.value = true
  await auth.logout()
}
</script>

<style scoped>
.app-header {
  font-family: var(--font-comic);
  font-weight: 800;
  -webkit-font-smoothing: antialiased;
}

.logo-text {
  position: relative;
}

.logout-btn {
  border: 1px solid transparent;
}

.logout-btn:hover {
  border-color: rgba(255, 107, 107, 0.2);
}
</style>