<template>
  <NuxtPwaManifest />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <PwaPrompt />
</template>

<script setup>
const { t } = useI18n()
const i18nHead = useLocaleHead({
  addSeoAttributes: true
})

// Configurações globais de SEO (Head)
useHead(() => ({
  htmlAttrs: {
    lang: i18nHead.value.htmlAttrs?.lang
  },
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} | ${t('seo.siteName')}` : t('seo.defaultTitle')
  },
  meta: [
    ...(i18nHead.value.meta || []),
    { name: 'description', content: t('seo.defaultDescription') },
    { name: 'theme-color', content: '#351966' },
    { name: 'apple-mobile-web-app-capable', content: 'yes' },
    { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
    { name: 'apple-mobile-web-app-title', content: 'Viva a Bíblia' }
  ],
  link: [
    ...(i18nHead.value.link || []),
    { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Merriweather:ital,wght@0,400;0,700;1,400&display=swap'
    }
  ]
}))
</script>
