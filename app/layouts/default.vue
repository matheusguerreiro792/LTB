<template>
  <div
    class="min-h-screen flex flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 transition-colors duration-300 selection:bg-primary-500/30">
    <!-- Header -->
    <header
      class="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 dark:bg-gray-950/80 border-b border-gray-200 dark:border-gray-800">
      <div class="container mx-auto px-4 h-16 flex items-center justify-between">
        <!-- Logo -->
        <NuxtLink :to="localePath('/')" class="flex items-center gap-2 group font-noto-sans">
          <img src="/VaB-logo.png" alt="Viva a Bíblia" class="h-14 w-auto">
          <span class="font-bold tracking-tight text-2xl text-gray-900 dark:text-white">Viva a
            <span class="text-primary-600 dark:text-primary-400">Bíblia</span></span>
        </NuxtLink>

        <!-- Desktop Nav -->
        <nav class="hidden md:flex items-center gap-8 font-medium">
          <NuxtLink :to="localePath('/devocionais')" class="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            {{ $t('nav.devotionals') }}</NuxtLink>
          <NuxtLink v-if="hasArticles" :to="localePath('/artigos')" class="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            {{ $t('nav.articles') }}</NuxtLink>
          <NuxtLink v-if="hasStudies" :to="localePath('/estudos')" class="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">{{ $t('nav.studies') }}</NuxtLink>
          <NuxtLink v-if="hasMaterials" :to="localePath('/materiais')" class="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            {{ $t('nav.materials') }}</NuxtLink>
          <NuxtLink :to="localePath('/sobre')" class="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">{{ $t('nav.about') }}
          </NuxtLink>
        </nav>

        <!-- Actions -->
        <div class="flex items-center gap-3">
          <!-- Language Switcher -->
          <div class="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-0.5 text-xs font-semibold" :aria-label="$t('nav.switchLanguage')">
            <NuxtLink
              :to="switchLocalePath('pt-BR') || localePath('/', 'pt-BR')"
              :class="locale === 'pt-BR' ? 'bg-white dark:bg-gray-950 text-primary-600 dark:text-primary-400 shadow-xs' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'"
              class="px-2.5 py-1 rounded-full transition-colors">
              PT
            </NuxtLink>
            <NuxtLink
              :to="switchLocalePath('en') || localePath('/', 'en')"
              :class="locale === 'en' ? 'bg-white dark:bg-gray-950 text-primary-600 dark:text-primary-400 shadow-xs' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'"
              class="px-2.5 py-1 rounded-full transition-colors">
              EN
            </NuxtLink>
          </div>

          <button @click="toggleTheme"
            class="p-2 flex rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            :aria-label="$t('nav.toggleTheme')">
            <Icon v-if="isDark" name="lucide:sun" class="w-5 h-5 text-gray-400 hover:text-yellow-400" />
            <Icon v-else name="lucide:moon" class="w-5 h-5 text-gray-500 hover:text-primary-600" />
          </button>

          <NuxtLink :to="localePath('/admin')"
            class="hidden md:flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 rounded-full font-medium hover:bg-gray-800 dark:hover:bg-gray-100 transition-all hover:shadow-lg hover:shadow-primary-500/20 text-sm">
            <span>{{ $t('nav.admin') }}</span>
            <Icon name="lucide:arrow-right" class="w-4 h-4" />
          </NuxtLink>

          <!-- Mobile Menu Toggle -->
          <button @click="isMobileMenuOpen = !isMobileMenuOpen"
            class="md:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
            <Icon :name="isMobileMenuOpen ? 'lucide:x' : 'lucide:menu'" class="w-6 h-6" />
          </button>
        </div>
      </div>

      <!-- Mobile Menu -->
      <div v-if="isMobileMenuOpen"
        class="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-4 space-y-4">
        <NuxtLink @click="isMobileMenuOpen = false" :to="localePath('/devocionais')" class="block font-medium hover:text-primary-600">
          {{ $t('nav.devotionals') }}</NuxtLink>
        <NuxtLink v-if="hasArticles" @click="isMobileMenuOpen = false" :to="localePath('/artigos')" class="block font-medium hover:text-primary-600">
          {{ $t('nav.articles') }}</NuxtLink>
        <NuxtLink v-if="hasStudies" @click="isMobileMenuOpen = false" :to="localePath('/estudos')" class="block font-medium hover:text-primary-600">
          {{ $t('nav.studies') }}</NuxtLink>
        <NuxtLink v-if="hasMaterials" @click="isMobileMenuOpen = false" :to="localePath('/materiais')" class="block font-medium hover:text-primary-600">
          {{ $t('nav.materials') }}</NuxtLink>
        <NuxtLink @click="isMobileMenuOpen = false" :to="localePath('/sobre')" class="block font-medium hover:text-primary-600">{{ $t('nav.about') }}
        </NuxtLink>
        <div class="pt-4 border-t border-gray-100 dark:border-gray-800">
          <NuxtLink @click="isMobileMenuOpen = false" :to="localePath('/admin')" class="flex items-center justify-between font-medium">
            {{ $t('nav.adminPanel') }}
            <Icon name="lucide:arrow-right" class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col w-full">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 py-12 mt-auto">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div class="md:col-span-2">
            <NuxtLink :to="localePath('/')" class="flex items-center gap-2 group mb-4 font-noto-sans">
              <img src="/VaB-logo.png" alt="Viva a Bíblia" class="h-12 w-auto">
              <span class="font-bold text-xl tracking-tight text-gray-900 dark:text-white">Viva a <span
                  class="text-primary-600 dark:text-primary-400">Bíblia</span></span>
            </NuxtLink>
            <p class="text-gray-500 dark:text-gray-400 text-sm max-w-sm leading-relaxed">
              {{ $t('footer.description') }}
            </p>
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white mb-4">{{ $t('footer.quickLinks') }}</h3>
            <ul class="space-y-3 text-sm text-gray-500 dark:text-gray-400">
              <li>
                <NuxtLink :to="localePath('/devocionais')" class="hover:text-primary-600 transition-colors">{{ $t('footer.dailyDevotionals') }}
                </NuxtLink>
              </li>
              <li v-if="hasArticles">
                <NuxtLink :to="localePath('/artigos')" class="hover:text-primary-600 transition-colors">{{ $t('footer.articles') }}
                </NuxtLink>
              </li>
              <li v-if="hasStudies">
                <NuxtLink :to="localePath('/estudos')" class="hover:text-primary-600 transition-colors">{{ $t('nav.studies') }}
                </NuxtLink>
              </li>
              <!-- <li><NuxtLink :to="localePath('/materiais')" class="hover:text-primary-600 transition-colors">Materiais</NuxtLink></li> -->
            </ul>
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white mb-4">{{ $t('footer.support') }}</h3>
            <ul class="space-y-3 text-sm text-gray-500 dark:text-gray-400">
              <li v-if="hasMaterials">
                <NuxtLink :to="localePath('/materiais')" class="hover:text-primary-600 transition-colors">{{ $t('footer.buyMaterials') }}</NuxtLink>
              </li>
              <li v-if="hasDonations">
                <NuxtLink :to="localePath('/doacoes')" class="hover:text-primary-600 transition-colors">{{ $t('footer.donations') }}</NuxtLink>
              </li>
              <li>
                <NuxtLink :to="localePath('/sobre')" class="hover:text-primary-600 transition-colors">{{ $t('footer.aboutProject') }}</NuxtLink>
              </li>
              <li>
                <NuxtLink :to="localePath('/politica-de-privacidade')" class="hover:text-primary-600 transition-colors">{{ $t('footer.privacyPolicy') }}</NuxtLink>
              </li>
            </ul>
          </div>
        </div>
        <div
          class="border-t border-gray-200 dark:border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p class="text-xs text-gray-400">
            {{ $t('footer.rights', { year: new Date().getFullYear() }) }}
          </p>
          <!-- <div class="flex items-center gap-4 text-gray-400">
            <a href="#" class="hover:text-gray-900 dark:hover:text-white transition-colors">
              <Icon name="lucide:instagram" class="w-5 h-5" />
            </a>
            <a href="#" class="hover:text-gray-900 dark:hover:text-white transition-colors">
              <Icon name="lucide:youtube" class="w-5 h-5" />
            </a>
          </div> -->
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const { locale } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const config = useRuntimeConfig()

const hasDonations = computed(() => Boolean(config.public.pix?.key?.trim()))

const { data: materiaisData } = await useFetch('/api/materiais', {
  key: 'materiais-list',
  default: () => []
})

const hasMaterials = computed(() => {
  return (materiaisData.value || []).some(
    item => item.ativo !== false && hasDocTranslation(item, locale.value)
  )
})

const { data: estudosData } = await useFetch('/api/estudos', {
  key: 'estudos-list',
  default: () => []
})

const hasStudies = computed(() => {
  return (estudosData.value || []).some(
    item => hasDocTranslation(item, locale.value)
  )
})

const { data: artigosData } = await useFetch('/api/artigos', {
  key: 'artigos-list',
  default: () => []
})

const hasArticles = computed(() => {
  return (artigosData.value || []).some(
    item => hasDocTranslation(item, locale.value)
  )
})

const isMobileMenuOpen = ref(false)
const isDark = ref(false)

const toggleTheme = () => {
  isDark.value = !isDark.value
  if (isDark.value) {
    document.documentElement.classList.add('dark')
    localStorage.theme = 'dark'
  } else {
    document.documentElement.classList.remove('dark')
    localStorage.theme = 'light'
  }
}

onMounted(() => {
  if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDark.value = true
    document.documentElement.classList.add('dark')
  } else {
    isDark.value = false
    document.documentElement.classList.remove('dark')
  }
})
</script>
