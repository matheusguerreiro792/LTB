<template>
  <ClientOnly>
    <!-- Update available banner -->
    <div
      v-if="pwa?.needRefresh"
      role="status"
      class="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-white dark:bg-gray-900 border border-primary-200 dark:border-primary-800 rounded-2xl shadow-xl p-4 flex items-start gap-3"
    >
      <div class="p-2 rounded-xl bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400 shrink-0">
        <Icon name="lucide:refresh-cw" class="w-5 h-5" />
      </div>
      <div class="flex-1 min-w-0">
        <p class="font-semibold text-sm text-gray-900 dark:text-white">
          {{ $t('pwa.updateTitle') }}
        </p>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {{ $t('pwa.updateDescription') }}
        </p>
        <div class="flex items-center gap-2 mt-3">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium transition-colors cursor-pointer"
            @click="pwa.updateServiceWorker()"
          >
            {{ $t('pwa.updateButton') }}
          </button>
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 text-xs font-medium transition-colors cursor-pointer"
            @click="pwa.cancelPrompt()"
          >
            {{ $t('pwa.dismiss') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Install app banner -->
    <div
      v-else-if="pwa?.showInstallPrompt && !pwa?.needRefresh"
      role="region"
      :aria-label="$t('pwa.installTitle')"
      class="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl p-4 flex items-start gap-3"
    >
      <img src="/pwa-192x192.png" alt="Viva a Bíblia" class="w-11 h-11 rounded-xl border border-gray-100 dark:border-gray-800 shrink-0" />
      <div class="flex-1 min-w-0">
        <p class="font-semibold text-sm text-gray-900 dark:text-white">
          {{ $t('pwa.installTitle') }}
        </p>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {{ $t('pwa.installDescription') }}
        </p>
        <div class="flex items-center gap-2 mt-3">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium transition-colors cursor-pointer"
            @click="pwa.install()"
          >
            {{ $t('pwa.installButton') }}
          </button>
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 text-xs font-medium transition-colors cursor-pointer"
            @click="pwa.cancelInstall()"
          >
            {{ $t('pwa.dismiss') }}
          </button>
        </div>
      </div>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
const { $pwa } = useNuxtApp()
const pwa = $pwa
</script>
