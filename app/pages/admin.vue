<template>
  <div class="container mx-auto px-4 py-12 flex justify-center items-center min-h-[70vh]">
    <div v-if="!isAuthenticated"
      class="w-full max-w-md bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl shadow-gray-200/50 dark:shadow-none">
      <div class="text-center mb-8">
        <div
          class="w-12 h-12 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 flex items-center justify-center mx-auto mb-4">
          <Icon name="lucide:lock" class="w-6 h-6" />
        </div>
        <h1 class="text-2xl font-bold">Acesso Restrito</h1>
        <p class="text-gray-500 text-sm mt-2">Área exclusiva para gerenciamento de conteúdo.</p>
      </div>

      <form @submit.prevent="login" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">E-mail</label>
          <input v-model="email" type="email" placeholder="admin@vivaabiblia.com" required
            class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-shadow">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label>
          <input v-model="password" type="password" placeholder="••••••••" required
            class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-shadow">
        </div>
        <div v-if="errorMessage" class="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/30 rounded-xl">
          {{ errorMessage }}
        </div>
        <button type="submit" :disabled="isLoading"
          class="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-primary-500/30 flex items-center justify-center gap-2 disabled:opacity-50">
          <span v-if="!isLoading">Entrar no Painel</span>
          <span v-else>Entrando...</span>
          <Icon v-if="!isLoading" name="lucide:arrow-right" class="w-4 h-4" />
        </button>
      </form>
    </div>

    <div v-else class="w-full max-w-5xl space-y-8">
      <header class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold">Painel Administrativo</h1>
          <p class="text-gray-500">Gerencie devocionais, artigos e estudos</p>
        </div>
        <button @click="logout"
          class="text-gray-500 hover:text-red-500 flex items-center gap-2 text-sm font-medium transition-colors">
          <Icon name="lucide:log-out" class="w-4 h-4" />
          Sair
        </button>
      </header>

      <div v-if="currentView === 'dashboard'" class="space-y-12">
        <!-- Estatísticas de Visitantes -->
        <section class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold flex items-center gap-2">
              <Icon name="lucide:bar-chart-3" class="w-5 h-5 text-primary-600" />
              Visitantes Únicos
            </h2>
            <button @click="fetchVisitStats" :disabled="visitStats.loading"
              class="text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50">
              <Icon name="lucide:refresh-cw" class="w-3.5 h-3.5" :class="{ 'animate-spin': visitStats.loading }" />
              Atualizar
            </button>
          </div>

          <div v-if="visitStats.error"
            class="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-sm">
            Não foi possível carregar as estatísticas de visitas. Verifique se as regras do Firestore permitem leitura na coleção <code class="font-mono font-semibold">analytics_daily</code>.
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium text-gray-500">Hoje</span>
                <div class="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center">
                  <Icon name="lucide:eye" class="w-4 h-4" />
                </div>
              </div>
              <p class="text-3xl font-bold tabular-nums">
                {{ visitStats.loading ? '—' : visitStats.today.toLocaleString('pt-BR') }}
              </p>
              <p class="text-xs text-gray-400 mt-1">Visitantes únicos hoje</p>
            </div>

            <div class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium text-gray-500">Últimos 7 dias</span>
                <div class="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center">
                  <Icon name="lucide:calendar-days" class="w-4 h-4" />
                </div>
              </div>
              <p class="text-3xl font-bold tabular-nums">
                {{ visitStats.loading ? '—' : visitStats.last7Days.toLocaleString('pt-BR') }}
              </p>
              <p class="text-xs text-gray-400 mt-1">Soma diária da última semana</p>
            </div>

            <div class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium text-gray-500">Últimos 30 dias</span>
                <div class="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center">
                  <Icon name="lucide:trending-up" class="w-4 h-4" />
                </div>
              </div>
              <p class="text-3xl font-bold tabular-nums">
                {{ visitStats.loading ? '—' : visitStats.last30Days.toLocaleString('pt-BR') }}
              </p>
              <p class="text-xs text-gray-400 mt-1">Soma diária do último mês</p>
            </div>
          </div>

          <!-- Mini gráfico de barras dos últimos 30 dias -->
          <div class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
            <div class="flex items-center justify-between mb-4">
              <span class="text-sm font-semibold text-gray-700 dark:text-gray-300">Visitas diárias (últimos 30 dias)</span>
              <span class="text-xs text-gray-400">Máx: {{ visitStatsMax.toLocaleString('pt-BR') }} / dia</span>
            </div>
            <div class="flex items-end gap-1 h-28 pt-2">
              <div v-for="day in visitStats.dailySeries" :key="day.date"
                class="flex-1 h-full flex flex-col justify-end group relative">
                <div
                  class="w-full rounded-t bg-primary-500/80 dark:bg-primary-400/80 group-hover:bg-primary-600 dark:group-hover:bg-primary-300 transition-all"
                  :style="{ height: day.count > 0 ? `${Math.max(8, Math.round((day.count / visitStatsMax) * 100))}%` : '3px', opacity: day.count > 0 ? 1 : 0.2 }"
                  :title="`${day.label}: ${day.count} ${day.count === 1 ? 'visita' : 'visitas'}`">
                </div>
              </div>
            </div>
            <div class="flex justify-between text-[11px] text-gray-400 mt-2">
              <span>{{ visitStats.dailySeries[0]?.label || '' }}</span>
              <span>{{ visitStats.dailySeries[Math.floor(visitStats.dailySeries.length / 2)]?.label || '' }}</span>
              <span>Hoje</span>
            </div>
          </div>
        </section>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div @click="openForm('new_devocional')"
            class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-primary-500 cursor-pointer transition-colors group">
            <div
              class="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Icon name="lucide:file-text" class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Novo Devocional</h3>
            <p class="text-sm text-gray-500 mt-1">Criar reflexão diária</p>
          </div>

          <div @click="openForm('new_artigo')"
            class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-primary-500 cursor-pointer transition-colors group">
            <div
              class="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Icon name="lucide:newspaper" class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Novo Artigo</h3>
            <p class="text-sm text-gray-500 mt-1">Publicar novo artigo</p>
          </div>

          <div @click="openForm('new_estudo')"
            class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-primary-500 cursor-pointer transition-colors group">
            <div
              class="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Icon name="lucide:book-open" class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Novo Estudo</h3>
            <p class="text-sm text-gray-500 mt-1">Criar artigo teológico</p>
          </div>

          <div @click="openForm('new_material')"
            class="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-primary-500 cursor-pointer transition-colors group">
            <div
              class="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Icon name="lucide:shopping-bag" class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Novo Material</h3>
            <p class="text-sm text-gray-500 mt-1">E-books, livros e cursos</p>
          </div>
        </div>

        <!-- Listagem de Materiais -->
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold flex items-center gap-2">
              <Icon name="lucide:shopping-bag" class="w-5 h-5 text-primary-600" />
              Materiais Cadastrados
            </h2>
            <button @click="openForm('new_material')"
              class="text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/50 font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
              <Icon name="lucide:plus" class="w-3.5 h-3.5" /> Adicionar Material
            </button>
          </div>
          <div
            class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div v-if="materiaisList.length === 0" class="p-6 text-center text-gray-500">Nenhum material encontrado.
            </div>
            <div v-for="mat in materiaisList" :key="mat.id"
              class="flex flex-col sm:flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div class="flex-1 mb-2 sm:mb-0">
                <div class="flex items-center gap-2">
                  <span
                    class="text-xs px-2 py-0.5 rounded-md font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-600">
                    {{ mat.categoria || 'Material' }}
                  </span>
                  <span v-if="mat.destaque"
                    class="text-xs px-2 py-0.5 rounded-md font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <Icon name="lucide:star" class="w-3 h-3 fill-current" /> Destaque
                  </span>
                  <span
                    :class="mat.ativo !== false ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-gray-100 text-gray-500 dark:bg-gray-800'"
                    class="text-xs px-2 py-0.5 rounded-md font-medium">
                    {{ mat.ativo !== false ? 'Ativo' : 'Pausado' }}
                  </span>
                  <h4 class="font-bold text-gray-900 dark:text-gray-100">{{ mat.titulo }}</h4>
                </div>
                <div class="text-sm text-gray-500 flex items-center gap-2 mt-1">
                  <span class="font-semibold text-emerald-600">R$ {{ Number(mat.preco || 0).toFixed(2).replace('.', ',')
                  }}</span> &bull;
                  <span v-if="mat.urlCheckout" class="truncate max-w-xs text-xs text-gray-400">Link configurado</span>
                  <span v-else class="text-xs text-amber-500">Sem link de checkout</span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button @click="editItem(mat, 'material')"
                  class="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                  title="Editar">
                  <Icon name="lucide:edit-2" class="w-4 h-4" />
                </button>
                <button @click="deleteItem(mat.id, 'materiais')"
                  class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  title="Excluir">
                  <Icon name="lucide:trash-2" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Listagem de Devocionais -->
        <div class="space-y-4">
          <h2 class="text-xl font-bold flex items-center gap-2">
            <Icon name="lucide:list" class="w-5 h-5 text-primary-600" />
            Devocionais Publicados
          </h2>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Coluna PT -->
            <div class="space-y-3">
              <div class="flex items-center justify-between px-1">
                <h3 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  Português (PT)
                </h3>
                <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  {{ devocionaisPt.length }}
                </span>
              </div>
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
                <div v-if="devocionaisPt.length === 0" class="p-6 text-center text-gray-500">
                  Nenhum devocional em português encontrado.
                </div>
                <div v-for="dev in devocionaisPt" :key="`pt-${dev.id}`"
                  class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors gap-2">
                  <div class="flex-1 min-w-0">
                    <h4 class="font-bold text-gray-900 dark:text-gray-100">{{ dev.titulo }}</h4>
                    <div class="text-sm text-gray-500 flex flex-wrap items-center gap-2 mt-0.5">
                      <span class="text-primary-600 font-medium">{{ dev.livro }}</span>
                      <span v-if="dev.tema">&bull; #{{ dev.tema }}</span>
                      <span>&bull; {{ formatDate(dev.createdAt) }}</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button @click="editItem(dev, 'devocional', 'pt-BR')"
                      class="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                      title="Editar em PT">
                      <Icon name="lucide:edit-2" class="w-4 h-4" />
                    </button>
                    <button @click="deleteItem(dev.id, 'devocionais')"
                      class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      title="Excluir">
                      <Icon name="lucide:trash-2" class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Coluna EN -->
            <div class="space-y-3">
              <div class="flex items-center justify-between px-1">
                <h3 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  English (EN)
                </h3>
                <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
                  {{ devocionaisEn.length }}
                </span>
              </div>
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
                <div v-if="devocionaisEn.length === 0" class="p-6 text-center text-gray-500">
                  Nenhum devocional em inglês encontrado.
                </div>
                <div v-for="item in devocionaisEn" :key="`en-${item.raw.id}`"
                  class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors gap-2">
                  <div class="flex-1 min-w-0 space-y-1">
                    <h4 class="font-bold text-gray-900 dark:text-gray-100">{{ item.en.titulo }}</h4>
                    <div class="text-sm text-gray-500 flex flex-wrap items-center gap-2">
                      <span v-if="item.en.livro" class="text-primary-600 font-medium">{{ item.en.livro }}</span>
                      <span v-if="item.en.tema">&bull; #{{ item.en.tema }}</span>
                      <span>&bull; {{ formatDate(item.raw.createdAt) }}</span>
                    </div>
                    <p v-if="item.en.versiculo" class="text-xs text-gray-500 dark:text-gray-400 italic line-clamp-1">
                      {{ item.en.versiculo }}
                    </p>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button @click="editItem(item.raw, 'devocional', 'en-US')"
                      class="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                      title="Editar em EN">
                      <Icon name="lucide:edit-2" class="w-4 h-4" />
                    </button>
                    <button @click="deleteItem(item.raw.id, 'devocionais')"
                      class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      title="Excluir">
                      <Icon name="lucide:trash-2" class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Listagem de Artigos -->
        <div class="space-y-4">
          <h2 class="text-xl font-bold flex items-center gap-2">
            <Icon name="lucide:newspaper" class="w-5 h-5 text-primary-600" />
            Artigos Publicados
          </h2>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Coluna PT -->
            <div class="space-y-3">
              <div class="flex items-center justify-between px-1">
                <h3 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  Português (PT)
                </h3>
                <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  {{ artigosPt.length }}
                </span>
              </div>
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
                <div v-if="artigosPt.length === 0" class="p-6 text-center text-gray-500">
                  Nenhum artigo em português encontrado.
                </div>
                <div v-for="art in artigosPt" :key="`pt-${art.id}`"
                  class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors gap-2">
                  <div class="flex-1 min-w-0 space-y-1">
                    <h4 class="font-bold text-gray-900 dark:text-gray-100">{{ art.titulo }}</h4>
                    <p v-if="art.versiculo" class="text-xs text-gray-500 dark:text-gray-400 italic line-clamp-1">
                      {{ art.versiculo }}
                    </p>
                    <div class="text-xs text-gray-500">
                      {{ formatDate(art.createdAt) }}
                    </div>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button @click="editItem(art, 'artigo', 'pt-BR')"
                      class="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                      title="Editar em PT">
                      <Icon name="lucide:edit-2" class="w-4 h-4" />
                    </button>
                    <button @click="deleteItem(art.id, 'artigos')"
                      class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      title="Excluir">
                      <Icon name="lucide:trash-2" class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Coluna EN -->
            <div class="space-y-3">
              <div class="flex items-center justify-between px-1">
                <h3 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  English (EN)
                </h3>
                <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
                  {{ artigosEn.length }}
                </span>
              </div>
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
                <div v-if="artigosEn.length === 0" class="p-6 text-center text-gray-500">
                  Nenhum artigo em inglês encontrado.
                </div>
                <div v-for="item in artigosEn" :key="`en-${item.raw.id}`"
                  class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors gap-2">
                  <div class="flex-1 min-w-0 space-y-1">
                    <h4 class="font-bold text-gray-900 dark:text-gray-100">{{ item.en.titulo }}</h4>
                    <p v-if="item.en.versiculo" class="text-xs text-gray-500 dark:text-gray-400 italic line-clamp-1">
                      {{ item.en.versiculo }}
                    </p>
                    <div class="text-xs text-gray-500">
                      {{ formatDate(item.raw.createdAt) }}
                    </div>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button @click="editItem(item.raw, 'artigo', 'en-US')"
                      class="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                      title="Editar em EN">
                      <Icon name="lucide:edit-2" class="w-4 h-4" />
                    </button>
                    <button @click="deleteItem(item.raw.id, 'artigos')"
                      class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      title="Excluir">
                      <Icon name="lucide:trash-2" class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Listagem de Estudos -->
        <div class="space-y-4">
          <h2 class="text-xl font-bold flex items-center gap-2">
            <Icon name="lucide:list" class="w-5 h-5 text-primary-600" />
            Estudos Publicados
          </h2>
          <div
            class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div v-if="estudosList.length === 0" class="p-6 text-center text-gray-500">Nenhum estudo encontrado.</div>
            <div v-for="estudo in estudosList" :key="estudo.id"
              class="flex flex-col sm:flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div class="flex-1 mb-2 sm:mb-0">
                <h4 class="font-bold text-gray-900 dark:text-gray-100">{{ estudo.titulo }}</h4>
                <div class="text-sm text-gray-500 flex items-center gap-2">
                  <span class="text-primary-600 font-medium">{{ estudo.livro }} {{ estudo.capitulo }}</span> &bull;
                  <span>{{ formatDate(estudo.createdAt) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button @click="editItem(estudo, 'estudo')"
                  class="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                  title="Editar">
                  <Icon name="lucide:edit-2" class="w-4 h-4" />
                </button>
                <button @click="deleteItem(estudo.id, 'estudos')"
                  class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  title="Excluir">
                  <Icon name="lucide:trash-2" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Formulário de Novo Devocional -->
      <div v-else-if="currentView === 'new_devocional'"
        class="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div class="border-b border-gray-100 dark:border-gray-800 p-6 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button @click="currentView = 'dashboard'"
              class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Icon name="lucide:arrow-left" class="w-5 h-5" />
            </button>
            <h2 class="text-xl font-bold">{{ editingId ? 'Editar Devocional' : 'Criar Novo Devocional' }}</h2>
          </div>
          <div class="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 text-xs font-semibold">
            <button type="button" @click="formLang = 'pt-BR'"
              :class="formLang === 'pt-BR' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              Português (PT-BR)
            </button>
            <button type="button" @click="formLang = 'en-US'"
              :class="formLang === 'en-US' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              English (EN-US)
            </button>
          </div>
        </div>

        <form @submit.prevent="submitDevocional" class="p-6 md:p-8 space-y-6">
          <template v-if="formLang === 'pt-BR'">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Título</label>
                <input v-model="devocionalForm.titulo" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Livro Bíblico (Ex:
                  Salmos)</label>
                <input v-model="devocionalForm.livro" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Versículo (Ex: Salmos 56:3 -
                  "No
                  dia em que eu...")</label>
                <input v-model="devocionalForm.versiculo" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Tema (Uma palavra, Ex:
                  Confiança)</label>
                <input v-model="devocionalForm.tema" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Conteúdo do Devocional
                  (Markdown
                  suportado)</label>
                <a href="https://www.markdownguide.org/cheat-sheet/" target="_blank"
                  class="text-xs text-primary-600 hover:underline flex items-center gap-1">
                  <Icon name="lucide:help-circle" class="w-3 h-3" />
                  Guia de formatação
                </a>
              </div>
              <textarea v-model="devocionalForm.conteudo" required rows="12"
                placeholder="## Título principal&#10;&#10;Escreva o seu texto aqui usando marcação...&#10;&#10;* **Negrito**&#10;* *Itálico*&#10;* [Links](https://...)"
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y font-mono text-sm"></textarea>
            </div>
          </template>

          <template v-else>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Campos opcionais em inglês americano (en-US). Se preenchidos, o devocional aparecerá automaticamente na
              versão em inglês.
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Title (EN-US)</label>
                <input v-model="devocionalForm.en.titulo" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Bible Book (Ex:
                  Psalms)</label>
                <input v-model="devocionalForm.en.livro" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Verse (EN-US)</label>
                <input v-model="devocionalForm.en.versiculo" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Topic (Ex: Trust)</label>
                <input v-model="devocionalForm.en.tema" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Devotional Content (Markdown -
                EN-US)</label>
              <textarea v-model="devocionalForm.en.conteudo" rows="12"
                placeholder="## Main title&#10;&#10;Write the English version here..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y font-mono text-sm"></textarea>
            </div>
          </template>

          <div v-if="submitMessage"
            :class="submitError ? 'bg-red-50 text-red-600 dark:bg-red-900/30' : 'bg-green-50 text-green-600 dark:bg-green-900/30'"
            class="p-4 rounded-xl text-sm">
            {{ submitMessage }}
          </div>

          <div class="pt-4 flex justify-end gap-4">
            <button type="button" @click="currentView = 'dashboard'"
              class="px-6 py-3 rounded-xl font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors">
              Cancelar
            </button>
            <button type="submit" :disabled="isSubmitting"
              class="bg-primary-600 hover:bg-primary-700 text-white font-medium px-8 py-3 rounded-xl transition-all shadow-lg shadow-primary-500/30 disabled:opacity-50 flex items-center gap-2">
              <Icon v-if="isSubmitting" name="lucide:loader" class="w-4 h-4 animate-spin" />
              <span>{{ isSubmitting ? 'Salvando...' : (editingId ? 'Salvar Alterações' : 'Publicar Devocional')
              }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Formulário de Novo Artigo -->
      <div v-else-if="currentView === 'new_artigo'"
        class="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div class="border-b border-gray-100 dark:border-gray-800 p-6 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button @click="currentView = 'dashboard'"
              class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Icon name="lucide:arrow-left" class="w-5 h-5" />
            </button>
            <h2 class="text-xl font-bold">{{ editingId ? 'Editar Artigo' : 'Criar Novo Artigo' }}</h2>
          </div>
          <div class="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 text-xs font-semibold">
            <button type="button" @click="formLang = 'pt-BR'"
              :class="formLang === 'pt-BR' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              Português (PT-BR)
            </button>
            <button type="button" @click="formLang = 'en-US'"
              :class="formLang === 'en-US' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              English (EN-US)
            </button>
          </div>
        </div>

        <form @submit.prevent="submitArtigo" class="p-6 md:p-8 space-y-6">
          <template v-if="formLang === 'pt-BR'">
            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Título</label>
              <input v-model="artigoForm.titulo" type="text" required
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Versículo-chave</label>
              <input v-model="artigoForm.versiculo" type="text" required
                placeholder="Ex: 'Porque Deus amou o mundo de tal maneira...' (João 3:16)"
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Conteúdo do Artigo
                  (Markdown)</label>
                <span class="text-xs text-gray-500">Suporta # títulos, **negrito**, *itálico*, > citações</span>
              </div>
              <textarea v-model="artigoForm.conteudo" required rows="12"
                placeholder="## Título principal&#10;&#10;Escreva o artigo aqui usando Markdown..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y font-mono text-sm"></textarea>
            </div>
          </template>

          <template v-else>
            <p class="text-xs text-gray-500 bg-gray-50 dark:bg-gray-800/60 px-4 py-2.5 rounded-xl">
              Campos opcionais em inglês americano (en-US). Se preenchidos, o artigo aparecerá automaticamente na
              versão em inglês do site (/en/articles).
            </p>
            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Title (EN-US)</label>
              <input v-model="artigoForm.en.titulo" type="text"
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Key Verse (EN-US)</label>
              <input v-model="artigoForm.en.versiculo" type="text"
                placeholder="Ex: 'For God so loved the world...' (John 3:16)"
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Article Content (Markdown -
                EN-US)</label>
              <textarea v-model="artigoForm.en.conteudo" rows="12"
                placeholder="## Main title&#10;&#10;Write the English version here..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y font-mono text-sm"></textarea>
            </div>
          </template>

          <div v-if="submitMessage"
            :class="submitError ? 'bg-red-50 text-red-600 dark:bg-red-900/30' : 'bg-green-50 text-green-600 dark:bg-green-900/30'"
            class="p-4 rounded-xl text-sm">
            {{ submitMessage }}
          </div>

          <div class="pt-4 flex justify-end gap-4">
            <button type="button" @click="currentView = 'dashboard'"
              class="px-6 py-3 rounded-xl font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors">
              Cancelar
            </button>
            <button type="submit" :disabled="isSubmitting"
              class="bg-primary-600 hover:bg-primary-700 text-white font-medium px-8 py-3 rounded-xl transition-all shadow-lg shadow-primary-500/30 disabled:opacity-50 flex items-center gap-2">
              <Icon v-if="isSubmitting" name="lucide:loader" class="w-4 h-4 animate-spin" />
              <span>{{ isSubmitting ? 'Salvando...' : (editingId ? 'Salvar Alterações' : 'Publicar Artigo')
              }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Formulário de Novo Estudo -->
      <div v-else-if="currentView === 'new_estudo'"
        class="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div class="border-b border-gray-100 dark:border-gray-800 p-6 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button @click="currentView = 'dashboard'"
              class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Icon name="lucide:arrow-left" class="w-5 h-5" />
            </button>
            <h2 class="text-xl font-bold">{{ editingId ? 'Editar Estudo' : 'Criar Novo Estudo' }}</h2>
          </div>
          <div class="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 text-xs font-semibold">
            <button type="button" @click="formLang = 'pt-BR'"
              :class="formLang === 'pt-BR' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              Português (PT-BR)
            </button>
            <button type="button" @click="formLang = 'en-US'"
              :class="formLang === 'en-US' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              English (EN-US)
            </button>
          </div>
        </div>

        <form @submit.prevent="submitEstudo" class="p-6 md:p-8 space-y-6">
          <template v-if="formLang === 'pt-BR'">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Título</label>
                <input v-model="estudoForm.titulo" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Tema (Uma palavra)</label>
                <input v-model="estudoForm.tema" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-1 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">URL da Imagem de Capa
                  (Opcional)</label>
                <input v-model="estudoForm.imagemCapa" type="url" placeholder="https://..."
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
                <p class="text-xs text-gray-500 mt-1">Cole o link público da imagem. Pode ser do Google Drive (link
                  direto).</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Livro</label>
                <input v-model="estudoForm.livro" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Capítulo</label>
                <input v-model="estudoForm.capitulo" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Versículo(s)</label>
                <input v-model="estudoForm.versiculos" type="text" required
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Conteúdo do Estudo (Markdown
                  suportado)</label>
                <a href="https://www.markdownguide.org/cheat-sheet/" target="_blank"
                  class="text-xs text-primary-600 hover:underline flex items-center gap-1">
                  <Icon name="lucide:help-circle" class="w-3 h-3" />
                  Guia de formatação
                </a>
              </div>
              <textarea v-model="estudoForm.conteudo" required rows="15"
                placeholder="## Introdução&#10;&#10;Escreva o estudo detalhado..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y font-mono text-sm"></textarea>
            </div>
          </template>

          <template v-else>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Campos opcionais em inglês americano (en-US).
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Title (EN-US)</label>
                <input v-model="estudoForm.en.titulo" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Topic (EN-US)</label>
                <input v-model="estudoForm.en.tema" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-1 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Cover Image URL (Optional -
                  EN-US)</label>
                <input v-model="estudoForm.en.imagemCapa" type="url" placeholder="https://..."
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Book (EN-US)</label>
                <input v-model="estudoForm.en.livro" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Chapter (EN-US)</label>
                <input v-model="estudoForm.en.capitulo" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Verse(s) (EN-US)</label>
                <input v-model="estudoForm.en.versiculos" type="text"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Study Content (Markdown -
                EN-US)</label>
              <textarea v-model="estudoForm.en.conteudo" rows="15"
                placeholder="## Introduction&#10;&#10;Write the English study here..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y font-mono text-sm"></textarea>
            </div>
          </template>

          <div v-if="submitMessage"
            :class="submitError ? 'bg-red-50 text-red-600 dark:bg-red-900/30' : 'bg-green-50 text-green-600 dark:bg-green-900/30'"
            class="p-4 rounded-xl text-sm">
            {{ submitMessage }}
          </div>

          <div class="pt-4 flex justify-end gap-4">
            <button type="button" @click="currentView = 'dashboard'"
              class="px-6 py-3 rounded-xl font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors">
              Cancelar
            </button>
            <button type="submit" :disabled="isSubmitting"
              class="bg-primary-600 hover:bg-primary-700 text-white font-medium px-8 py-3 rounded-xl transition-all shadow-lg shadow-primary-500/30 disabled:opacity-50 flex items-center gap-2">
              <Icon v-if="isSubmitting" name="lucide:loader" class="w-4 h-4 animate-spin" />
              <span>{{ isSubmitting ? 'Salvando...' : (editingId ? 'Salvar Alterações' : 'Publicar Estudo') }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Formulário de Novo Material -->
      <div v-else-if="currentView === 'new_material'"
        class="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div class="border-b border-gray-100 dark:border-gray-800 p-6 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button @click="currentView = 'dashboard'"
              class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Icon name="lucide:arrow-left" class="w-5 h-5" />
            </button>
            <h2 class="text-xl font-bold">{{ editingId ? 'Editar Material' : 'Cadastrar Novo Material' }}</h2>
          </div>
          <div class="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 text-xs font-semibold">
            <button type="button" @click="formLang = 'pt-BR'"
              :class="formLang === 'pt-BR' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              Português (PT-BR)
            </button>
            <button type="button" @click="formLang = 'en-US'"
              :class="formLang === 'en-US' ? 'bg-white dark:bg-gray-900 text-primary-600 shadow-xs' : 'text-gray-500'"
              class="px-3 py-1.5 rounded-lg transition-colors">
              English (EN-US)
            </button>
          </div>
        </div>

        <form @submit.prevent="submitMaterial" class="p-6 md:p-8 space-y-6">
          <template v-if="formLang === 'pt-BR'">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Título do Produto /
                  Material</label>
                <input v-model="materialForm.titulo" type="text" required placeholder="Ex: Guia de Estudo"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Categoria</label>
                <input v-model="materialForm.categoria" type="text" required
                  placeholder="Ex: E-Book, Livro Físico, Curso, Devocional"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Preço (R$)</label>
                <input v-model.number="materialForm.preco" type="number" step="0.01" min="0" required
                  placeholder="29.90"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Link de Checkout / Compra
                  (Kiwify, Hotmart, Amazon, etc.)</label>
                <input v-model="materialForm.urlCheckout" type="url" required
                  placeholder="https://pay.kiwify.com.br/..."
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">URL da Imagem de Capa
                (Opcional)</label>
              <input v-model="materialForm.urlImagem" type="url" placeholder="https://..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              <p class="text-xs text-gray-500 mt-1">Se não preenchido, será exibido o design ilustrativo padrão.</p>
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Descrição / Resumo do
                Material</label>
              <textarea v-model="materialForm.descricao" required rows="4"
                placeholder="Aprenda a extrair o máximo das suas leituras bíblicas com este guia passo a passo..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y text-sm"></textarea>
            </div>
          </template>

          <template v-else>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Campos opcionais em inglês americano (en-US).
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Product / Material Title
                  (EN-US)</label>
                <input v-model="materialForm.en.titulo" type="text" placeholder="Ex: Study Guide"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Category (EN-US)</label>
                <input v-model="materialForm.en.categoria" type="text" placeholder="Ex: E-Book, Book, Course"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (USD $)</label>
                <input v-model.number="materialForm.en.preco" type="number" step="0.01" min="0" placeholder="9.90"
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Checkout / Purchase Link
                  (EN-US)</label>
                <input v-model="materialForm.en.urlCheckout" type="url" placeholder="https://..."
                  class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Cover Image URL (Optional -
                EN-US)</label>
              <input v-model="materialForm.en.urlImagem" type="url" placeholder="https://..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow">
            </div>

            <div class="space-y-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description (EN-US)</label>
              <textarea v-model="materialForm.en.descricao" rows="4" placeholder="Write the English description here..."
                class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 transition-shadow resize-y text-sm"></textarea>
            </div>
          </template>

          <!-- Opções Booleanas: Destaque e Ativo -->
          <div
            class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
            <label class="flex items-center gap-3 cursor-pointer select-none">
              <input v-model="materialForm.destaque" type="checkbox"
                class="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500">
              <div>
                <span class="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                  <Icon name="lucide:star" class="w-4 h-4 text-amber-500" />
                  Produto em Destaque
                </span>
                <p class="text-xs text-gray-500">Exibir com selo de destaque e prioridade visual</p>
              </div>
            </label>

            <label class="flex items-center gap-3 cursor-pointer select-none">
              <input v-model="materialForm.ativo" type="checkbox"
                class="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500">
              <div>
                <span class="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                  Material Ativo / Visível
                </span>
                <p class="text-xs text-gray-500">Deixe desmarcado se quiser ocultar temporariamente</p>
              </div>
            </label>
          </div>

          <div v-if="submitMessage"
            :class="submitError ? 'bg-red-50 text-red-600 dark:bg-red-900/30' : 'bg-green-50 text-green-600 dark:bg-green-900/30'"
            class="p-4 rounded-xl text-sm">
            {{ submitMessage }}
          </div>

          <div class="pt-4 flex justify-end gap-4">
            <button type="button" @click="currentView = 'dashboard'"
              class="px-6 py-3 rounded-xl font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors">
              Cancelar
            </button>
            <button type="submit" :disabled="isSubmitting"
              class="bg-primary-600 hover:bg-primary-700 text-white font-medium px-8 py-3 rounded-xl transition-all shadow-lg shadow-primary-500/30 disabled:opacity-50 flex items-center gap-2">
              <Icon v-if="isSubmitting" name="lucide:loader" class="w-4 h-4 animate-spin" />
              <span>{{ isSubmitting ? 'Salvando...' : (editingId ? 'Salvar Alterações' : 'Cadastrar Material') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { collection, addDoc, updateDoc, doc, deleteDoc, getDocs, query, orderBy, where, documentId, serverTimestamp } from 'firebase/firestore'
import { ANALYTICS_COLLECTION, getLastNDaysKeys } from '~/utils/analytics'

useHead({
  title: 'Admin',
})

const { $auth, $firestore } = useNuxtApp()

const isAuthenticated = ref(false)
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const isLoading = ref(false)

// Dashboard State
const currentView = ref('dashboard')

// Formulário Devocional
const isSubmitting = ref(false)
const submitMessage = ref('')
const submitError = ref(false)

const formLang = ref('pt-BR')

const devocionalForm = reactive({
  titulo: '',
  livro: '',
  versiculo: '',
  tema: '',
  conteudo: '',
  en: {
    titulo: '',
    livro: '',
    versiculo: '',
    tema: '',
    conteudo: ''
  }
})

const devocionaisList = ref([])
const artigosList = ref([])
const estudosList = ref([])
const materiaisList = ref([])
const editingId = ref(null)

const visitStats = reactive({
  loading: true,
  error: false,
  today: 0,
  last7Days: 0,
  last30Days: 0,
  dailySeries: []
})

const visitStatsMax = computed(() => {
  const max = Math.max(0, ...visitStats.dailySeries.map(d => d.count))
  return max > 0 ? max : 1
})

const devocionaisPt = computed(() => {
  return devocionaisList.value.filter(dev => hasDocTranslation(dev, 'pt-BR'))
})

const devocionaisEn = computed(() => {
  return devocionaisList.value
    .filter(dev => hasDocTranslation(dev, 'en'))
    .map(dev => ({
      raw: dev,
      en: useLocalizedDoc(dev, 'en')
    }))
})

const artigoForm = reactive({
  titulo: '',
  versiculo: '',
  conteudo: '',
  en: {
    titulo: '',
    versiculo: '',
    conteudo: ''
  }
})

const artigosPt = computed(() => {
  return artigosList.value.filter(art => hasDocTranslation(art, 'pt-BR'))
})

const artigosEn = computed(() => {
  return artigosList.value
    .filter(art => hasDocTranslation(art, 'en'))
    .map(art => ({
      raw: art,
      en: useLocalizedDoc(art, 'en')
    }))
})

const estudoForm = reactive({
  titulo: '',
  livro: '',
  capitulo: '',
  versiculos: '',
  tema: '',
  imagemCapa: '',
  conteudo: '',
  en: {
    titulo: '',
    livro: '',
    capitulo: '',
    versiculos: '',
    tema: '',
    imagemCapa: '',
    conteudo: ''
  }
})

const materialForm = reactive({
  titulo: '',
  categoria: '',
  preco: '',
  urlCheckout: '',
  urlImagem: '',
  descricao: '',
  destaque: false,
  ativo: true,
  en: {
    titulo: '',
    categoria: '',
    preco: '',
    urlCheckout: '',
    urlImagem: '',
    descricao: ''
  }
})

const buildTranslationsPayload = (enObj) => {
  const cleaned = {}
  for (const [k, v] of Object.entries(enObj || {})) {
    if (typeof v === 'string' && v.trim() !== '') {
      cleaned[k] = v.trim()
    } else if (typeof v === 'number' && !Number.isNaN(v)) {
      cleaned[k] = v
    }
  }
  return Object.keys(cleaned).length > 0 ? { 'en-US': cleaned } : {}
}

const resetEnFields = (enObj) => {
  for (const key of Object.keys(enObj)) {
    enObj[key] = ''
  }
}

const fetchLists = async () => {
  if (!$firestore) return

  try {
    // Buscar devocionais
    const devQ = query(collection($firestore, 'devocionais'), orderBy('createdAt', 'desc'))
    const devSnap = await getDocs(devQ)
    devocionaisList.value = devSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))

    // Buscar artigos
    const artQ = query(collection($firestore, 'artigos'), orderBy('createdAt', 'desc'))
    const artSnap = await getDocs(artQ)
    artigosList.value = artSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))

    // Buscar estudos
    const estQ = query(collection($firestore, 'estudos'), orderBy('createdAt', 'desc'))
    const estSnap = await getDocs(estQ)
    estudosList.value = estSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))

    // Buscar materiais
    const matQ = query(collection($firestore, 'materiais'), orderBy('createdAt', 'desc'))
    const matSnap = await getDocs(matQ)
    materiaisList.value = matSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    console.error("Erro ao buscar listas:", error)
  }
}

const fetchVisitStats = async () => {
  if (!$firestore) return
  visitStats.loading = true
  visitStats.error = false

  try {
    const keys30 = getLastNDaysKeys(30)
    const startKey = keys30[0]
    const keys7Set = new Set(keys30.slice(-7))
    const todayKey = keys30[keys30.length - 1]

    const q = query(
      collection($firestore, ANALYTICS_COLLECTION),
      where(documentId(), '>=', startKey)
    )
    const snap = await getDocs(q)
    const countsByDate = new Map()
    snap.forEach((d) => {
      const data = d.data()
      countsByDate.set(d.id, Number(data?.count || 0))
    })

    let last7 = 0
    let last30 = 0
    const series = keys30.map((dateKey) => {
      const count = countsByDate.get(dateKey) || 0
      last30 += count
      if (keys7Set.has(dateKey)) {
        last7 += count
      }
      const [, m, d] = dateKey.split('-')
      return {
        date: dateKey,
        label: `${d}/${m}`,
        count
      }
    })

    visitStats.today = countsByDate.get(todayKey) || 0
    visitStats.last7Days = last7
    visitStats.last30Days = last30
    visitStats.dailySeries = series
  } catch (error) {
    console.error('Erro ao buscar estatísticas de visitas:', error)
    visitStats.error = true
  } finally {
    visitStats.loading = false
  }
}

const formatDate = (timestamp) => {
  if (!timestamp) return ''
  return timestamp.toDate().toLocaleDateString('pt-BR')
}

onMounted(() => {
  if ($auth) {
    onAuthStateChanged($auth, (user) => {
      isAuthenticated.value = !!user
      if (user) {
        fetchLists()
        fetchVisitStats()
      }
    })
  }
})

const login = async () => {
  if (!$auth) {
    errorMessage.value = "Firebase não inicializado corretamente. Verifique suas chaves."
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    await signInWithEmailAndPassword($auth, email.value, password.value)
    // O onAuthStateChanged vai mudar o isAuthenticated automaticamente
  } catch (error) {
    errorMessage.value = "Acesso negado. Verifique seu e-mail e senha."
    console.error("Erro no login:", error)
  } finally {
    isLoading.value = false
  }
}

const logout = async () => {
  if ($auth) {
    await signOut($auth)
  }
}

const submitDevocional = async () => {
  if (!$firestore) {
    submitError.value = true
    submitMessage.value = "Erro: Firestore não está conectado."
    return
  }

  isSubmitting.value = true
  submitError.value = false
  submitMessage.value = ''

  try {
    const data = {
      titulo: devocionalForm.titulo,
      livro: devocionalForm.livro,
      versiculo: devocionalForm.versiculo,
      tema: devocionalForm.tema,
      conteudo: devocionalForm.conteudo,
      translations: buildTranslationsPayload(devocionalForm.en),
    }

    if (editingId.value) {
      const docRef = doc($firestore, "devocionais", editingId.value)
      await updateDoc(docRef, data)
      submitMessage.value = "Devocional atualizado com sucesso!"
    } else {
      data.createdAt = serverTimestamp()
      await addDoc(collection($firestore, "devocionais"), data)
      submitMessage.value = "Devocional publicado com sucesso!"
    }

    // Limpar form
    devocionalForm.titulo = ''
    devocionalForm.versiculo = ''
    devocionalForm.tema = ''
    devocionalForm.conteudo = ''
    devocionalForm.livro = ''
    resetEnFields(devocionalForm.en)
    formLang.value = 'pt-BR'
    editingId.value = null

    fetchLists()
    setTimeout(() => {
      submitMessage.value = ''
      currentView.value = 'dashboard'
    }, 2000)

  } catch (e) {
    console.error("Erro ao salvar devocional: ", e)
    submitError.value = true
    submitMessage.value = "Erro ao salvar devocional. Tente novamente."
  } finally {
    isSubmitting.value = false
  }
}

const submitArtigo = async () => {
  if (!$firestore) {
    submitError.value = true
    submitMessage.value = "Erro: Firestore não está conectado."
    return
  }

  isSubmitting.value = true
  submitError.value = false
  submitMessage.value = ''

  try {
    const data = {
      titulo: artigoForm.titulo,
      versiculo: artigoForm.versiculo,
      conteudo: artigoForm.conteudo,
      translations: buildTranslationsPayload(artigoForm.en),
    }

    if (editingId.value) {
      const docRef = doc($firestore, "artigos", editingId.value)
      await updateDoc(docRef, data)
      submitMessage.value = "Artigo atualizado com sucesso!"
    } else {
      data.createdAt = serverTimestamp()
      await addDoc(collection($firestore, "artigos"), data)
      submitMessage.value = "Artigo publicado com sucesso!"
    }

    // Limpar form
    artigoForm.titulo = ''
    artigoForm.versiculo = ''
    artigoForm.conteudo = ''
    resetEnFields(artigoForm.en)
    formLang.value = 'pt-BR'
    editingId.value = null

    fetchLists()
    setTimeout(() => {
      submitMessage.value = ''
      currentView.value = 'dashboard'
    }, 2000)

  } catch (e) {
    console.error("Erro ao salvar artigo: ", e)
    submitError.value = true
    submitMessage.value = "Erro ao salvar artigo. Tente novamente."
  } finally {
    isSubmitting.value = false
  }
}

const submitEstudo = async () => {
  if (!$firestore) {
    submitError.value = true
    submitMessage.value = "Erro: Firestore não está conectado."
    return
  }

  isSubmitting.value = true
  submitError.value = false
  submitMessage.value = ''

  try {
    const data = {
      titulo: estudoForm.titulo,
      livro: estudoForm.livro,
      capitulo: estudoForm.capitulo,
      versiculos: estudoForm.versiculos,
      tema: estudoForm.tema,
      imagemCapa: estudoForm.imagemCapa || '',
      conteudo: estudoForm.conteudo,
      translations: buildTranslationsPayload(estudoForm.en),
    }

    if (editingId.value) {
      const docRef = doc($firestore, "estudos", editingId.value)
      await updateDoc(docRef, data)
      submitMessage.value = "Estudo atualizado com sucesso!"
    } else {
      data.createdAt = serverTimestamp()
      await addDoc(collection($firestore, "estudos"), data)
      submitMessage.value = "Estudo publicado com sucesso!"
    }

    // Limpar form
    estudoForm.titulo = ''
    estudoForm.livro = ''
    estudoForm.capitulo = ''
    estudoForm.versiculos = ''
    estudoForm.tema = ''
    estudoForm.imagemCapa = ''
    estudoForm.conteudo = ''
    resetEnFields(estudoForm.en)
    formLang.value = 'pt-BR'
    editingId.value = null

    fetchLists()
    setTimeout(() => {
      submitMessage.value = ''
      currentView.value = 'dashboard'
    }, 2000)

  } catch (e) {
    console.error("Erro ao salvar estudo: ", e)
    submitError.value = true
    submitMessage.value = "Erro ao salvar estudo. Tente novamente."
  } finally {
    isSubmitting.value = false
  }
}

const submitMaterial = async () => {
  if (!$firestore) {
    submitError.value = true
    submitMessage.value = "Erro: Firestore não está conectado."
    return
  }

  isSubmitting.value = true
  submitError.value = false
  submitMessage.value = ''

  try {
    const data = {
      titulo: materialForm.titulo,
      categoria: materialForm.categoria,
      preco: Number(materialForm.preco) || 0,
      urlCheckout: materialForm.urlCheckout,
      urlImagem: materialForm.urlImagem || '',
      descricao: materialForm.descricao,
      destaque: Boolean(materialForm.destaque),
      ativo: Boolean(materialForm.ativo),
      translations: buildTranslationsPayload(materialForm.en)
    }

    if (editingId.value) {
      const docRef = doc($firestore, "materiais", editingId.value)
      await updateDoc(docRef, data)
      submitMessage.value = "Material atualizado com sucesso!"
    } else {
      data.createdAt = serverTimestamp()
      await addDoc(collection($firestore, "materiais"), data)
      submitMessage.value = "Material cadastrado com sucesso!"
    }

    // Limpar form
    materialForm.titulo = ''
    materialForm.categoria = ''
    materialForm.preco = ''
    materialForm.urlCheckout = ''
    materialForm.urlImagem = ''
    materialForm.descricao = ''
    materialForm.destaque = false
    materialForm.ativo = true
    resetEnFields(materialForm.en)
    formLang.value = 'pt-BR'
    editingId.value = null

    fetchLists()
    setTimeout(() => {
      submitMessage.value = ''
      currentView.value = 'dashboard'
    }, 2000)

  } catch (e) {
    console.error("Erro ao salvar material: ", e)
    submitError.value = true
    submitMessage.value = "Erro ao salvar material. Tente novamente."
  } finally {
    isSubmitting.value = false
  }
}

const openForm = (viewName) => {
  editingId.value = null
  formLang.value = 'pt-BR'
  if (viewName === 'new_devocional') {
    devocionalForm.titulo = ''
    devocionalForm.livro = ''
    devocionalForm.versiculo = ''
    devocionalForm.tema = ''
    devocionalForm.conteudo = ''
    resetEnFields(devocionalForm.en)
  } else if (viewName === 'new_artigo') {
    artigoForm.titulo = ''
    artigoForm.versiculo = ''
    artigoForm.conteudo = ''
    resetEnFields(artigoForm.en)
  } else if (viewName === 'new_estudo') {
    estudoForm.titulo = ''
    estudoForm.livro = ''
    estudoForm.capitulo = ''
    estudoForm.versiculos = ''
    estudoForm.tema = ''
    estudoForm.imagemCapa = ''
    estudoForm.conteudo = ''
    resetEnFields(estudoForm.en)
  } else if (viewName === 'new_material') {
    materialForm.titulo = ''
    materialForm.categoria = ''
    materialForm.preco = ''
    materialForm.urlCheckout = ''
    materialForm.urlImagem = ''
    materialForm.descricao = ''
    materialForm.destaque = false
    materialForm.ativo = true
    resetEnFields(materialForm.en)
  }
  currentView.value = viewName
}

const editItem = (item, type, initialLang = 'pt-BR') => {
  editingId.value = item.id
  formLang.value = initialLang
  const en = item.translations?.['en-US'] || {}
  if (type === 'devocional') {
    devocionalForm.titulo = item.titulo || ''
    devocionalForm.livro = item.livro || ''
    devocionalForm.versiculo = item.versiculo || ''
    devocionalForm.tema = item.tema || ''
    devocionalForm.conteudo = item.conteudo || ''
    devocionalForm.en.titulo = en.titulo || ''
    devocionalForm.en.livro = en.livro || ''
    devocionalForm.en.versiculo = en.versiculo || ''
    devocionalForm.en.tema = en.tema || ''
    devocionalForm.en.conteudo = en.conteudo || ''
    currentView.value = 'new_devocional'
  } else if (type === 'artigo') {
    artigoForm.titulo = item.titulo || ''
    artigoForm.versiculo = item.versiculo || ''
    artigoForm.conteudo = item.conteudo || ''
    artigoForm.en.titulo = en.titulo || ''
    artigoForm.en.versiculo = en.versiculo || ''
    artigoForm.en.conteudo = en.conteudo || ''
    currentView.value = 'new_artigo'
  } else if (type === 'estudo') {
    estudoForm.titulo = item.titulo || ''
    estudoForm.livro = item.livro || ''
    estudoForm.capitulo = item.capitulo || ''
    estudoForm.versiculos = item.versiculos || ''
    estudoForm.tema = item.tema || ''
    estudoForm.imagemCapa = item.imagemCapa || ''
    estudoForm.conteudo = item.conteudo || ''
    estudoForm.en.titulo = en.titulo || ''
    estudoForm.en.livro = en.livro || ''
    estudoForm.en.capitulo = en.capitulo || ''
    estudoForm.en.versiculos = en.versiculos || ''
    estudoForm.en.tema = en.tema || ''
    estudoForm.en.imagemCapa = en.imagemCapa || ''
    estudoForm.en.conteudo = en.conteudo || ''
    currentView.value = 'new_estudo'
  } else if (type === 'material') {
    materialForm.titulo = item.titulo || ''
    materialForm.categoria = item.categoria || ''
    materialForm.preco = item.preco ?? ''
    materialForm.urlCheckout = item.urlCheckout || ''
    materialForm.urlImagem = item.urlImagem || ''
    materialForm.descricao = item.descricao || ''
    materialForm.destaque = Boolean(item.destaque)
    materialForm.ativo = item.ativo !== false
    materialForm.en.titulo = en.titulo || ''
    materialForm.en.categoria = en.categoria || ''
    materialForm.en.preco = en.preco ?? ''
    materialForm.en.urlCheckout = en.urlCheckout || ''
    materialForm.en.urlImagem = en.urlImagem || ''
    materialForm.en.descricao = en.descricao || ''
    currentView.value = 'new_material'
  }
}

const deleteItem = async (id, collectionName) => {
  if (!confirm('Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.')) return

  if (!$firestore) return
  try {
    await deleteDoc(doc($firestore, collectionName, id))
    fetchLists()
  } catch (error) {
    console.error("Erro ao excluir item:", error)
    alert('Erro ao excluir. Tente novamente.')
  }
}
</script>
