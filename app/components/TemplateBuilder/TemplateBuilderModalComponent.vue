<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center px-2 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-8 lg:py-12 bg-slate-900/60 backdrop-blur-sm"
        @click.self="closeModal"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="$t('template_builder.title')"
          class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-6xl h-full flex flex-col overflow-hidden"
        >
          <!-- Header -->
          <div class="px-4 sm:px-6 py-3 border-b border-slate-100 dark:border-slate-700 flex flex-wrap items-center gap-3 flex-shrink-0">
            <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 mr-auto">
              {{ $t('template_builder.title') }}
            </h3>

            <div class="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 order-last w-full sm:order-none sm:w-auto overflow-x-auto">
              <span class="text-xs text-slate-500 dark:text-slate-400 px-2 whitespace-nowrap">
                {{ $t('template_builder.preset') }}
              </span>
              <button
                v-for="preset in presets"
                :key="preset"
                type="button"
                class="text-xs font-medium px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap"
                @click="applyPreset(preset)"
              >
                {{ $t(`template_builder.presets.${preset}`) }}
              </button>
            </div>

            <button
              type="button"
              class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors disabled:opacity-50"
              :disabled="templateStore.isSaving"
              :aria-label="$t('buttons.close')"
              @click="closeModal"
            >
              <svg
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Mobile switch between settings and preview -->
          <div class="flex lg:hidden p-1 m-2 mb-0 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              v-for="pane in mobilePanes"
              :key="pane"
              type="button"
              class="flex-1 text-xs font-medium py-1.5 rounded-md transition-colors"
              :class="mobilePane === pane
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'"
              @click="mobilePane = pane"
            >
              {{ $t(`template_builder.panes.${pane}`) }}
            </button>
          </div>

          <!-- Body -->
          <div class="flex-1 min-h-0 flex">
            <!-- Settings -->
            <aside
              class="w-full lg:w-[340px] lg:flex-shrink-0 lg:border-r border-slate-200 dark:border-slate-700 overflow-y-auto custom-scrollbar"
              :class="mobilePane === 'settings' ? 'block' : 'hidden lg:block'"
            >
              <template-builder-section
                v-if="templateStore.customTemplates.length"
                :title="`${$t('template_builder.saved.title')} (${templateStore.customTemplates.length})`"
                :open="!editingId"
              >
                <template-builder-saved-list
                  :templates="templateStore.customTemplates"
                  :active-value="editingValue"
                  :loading-value="loadingValue"
                  :busy="isBusy"
                  @edit="openSavedTemplate"
                  @delete="askDelete"
                />
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.generate')" open>
                <template-builder-generation-panel :config="config" />
              </template-builder-section>

              <div
                v-if="generationResult"
                role="status"
                class="mx-4 mt-4 px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-200"
              >
                <p class="font-semibold">
                  {{ $t('template_builder.generate.applied') }}
                </p>
                <p v-if="generationResult.summary" class="mt-1 whitespace-pre-line">
                  {{ generationResult.summary }}
                </p>
                <div class="mt-2 flex gap-3">
                  <button
                    type="button"
                    class="font-semibold hover:underline"
                    @click="undoGeneration"
                  >
                    {{ $t('template_builder.generate.undo') }}
                  </button>
                  <button
                    type="button"
                    class="text-indigo-500 hover:underline"
                    @click="generationResult = null"
                  >
                    {{ $t('template_builder.generate.keep') }}
                  </button>
                </div>
              </div>

              <div
                v-if="editingId"
                class="mx-4 mt-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300"
              >
                <span class="flex-1 min-w-0 truncate">
                  {{ $t('template_builder.saved.editing', { name: editingLabel }) }}
                </span>
                <button
                  type="button"
                  class="flex-shrink-0 font-semibold hover:underline disabled:opacity-50"
                  :disabled="isBusy"
                  @click="startNewTemplate"
                >
                  {{ $t('template_builder.saved.new') }}
                </button>
              </div>

              <div class="p-4 border-b border-slate-200 dark:border-slate-700">
                <label for="template-builder-name" class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {{ $t('template_builder.name') }}
                </label>
                <input
                  id="template-builder-name"
                  v-model="templateName"
                  type="text"
                  maxlength="60"
                  :placeholder="$t('template_builder.name_placeholder')"
                  class="w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-400"
                  :class="nameError ? 'border-red-400' : 'border-slate-200 dark:border-slate-600'"
                >
                <p v-if="nameError" class="mt-1 text-xs text-red-500">
                  {{ nameError }}
                </p>
                <p
                  v-if="templateStore.limits"
                  class="mt-2 text-xs"
                  :class="templateStore.isLimitReached ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'"
                >
                  {{ $t('template_builder.limits.counter', { used: templateStore.limits.used, max: templateStore.limits.max }) }}
                </p>
              </div>

              <template-builder-section :title="$t('template_builder.sections.page')" open>
                <template-builder-color-field v-model="config.page.text" :label="$t('template_builder.fields.text')" />
                <div>
                  <label for="template-builder-font" class="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                    {{ $t('template_builder.fields.font') }}
                  </label>
                  <select
                    id="template-builder-font"
                    v-model="config.page.fontFamily"
                    class="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none"
                  >
                    <option
                      v-for="fontName in fonts"
                      :key="fontName"
                      :value="fontName">
                      {{ fontName }}
                    </option>
                  </select>
                </div>
                <div>
                  <label for="template-builder-weight" class="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                    {{ $t('template_builder.fields.font_weight') }}
                  </label>
                  <select
                    id="template-builder-weight"
                    v-model.number="config.page.fontWeight"
                    class="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none"
                  >
                    <option
                      v-for="weight in fontWeights"
                      :key="weight"
                      :value="weight">
                      {{ weight }}
                    </option>
                  </select>
                </div>
                <template-builder-range-field
                  v-model="config.chat.maxWidth"
                  :label="$t('template_builder.fields.chat_width')"
                  :min="420"
                  :max="960"
                  :step="10"
                  unit="px"
                />
                <template-builder-range-field
                  v-model="config.chat.messageGap"
                  :label="$t('template_builder.fields.message_gap')"
                  :min="8"
                  :max="48"
                  unit="px"
                />
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.background')" open>
                <template-builder-segmented-field v-model="config.page.backgroundMode" :options="backgroundModeOptions" />

                <template-builder-color-field v-model="config.page.background" :label="$t('template_builder.fields.background_color')" />
                <p v-if="config.page.backgroundMode !== 'color'" class="-mt-2 text-[11px] text-slate-400">
                  {{ $t('template_builder.hints.background_color') }}
                </p>

                <template v-if="config.page.backgroundMode === 'gradient'">
                  <div>
                    <span class="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                      {{ $t('template_builder.gradient.swatches') }}
                    </span>
                    <div class="grid grid-cols-8 gap-1">
                      <button
                        v-for="(swatch, index) in gradientSwatches"
                        :key="index"
                        type="button"
                        class="h-7 rounded-md border border-slate-200 dark:border-slate-600 hover:scale-110 transition-transform"
                        :style="{ backgroundImage: swatchCss(swatch) }"
                        :aria-label="`${$t('template_builder.gradient.swatches')} ${index + 1}`"
                        @click="applyGradientSwatch(swatch)"
                      />
                    </div>
                  </div>
                  <template-builder-segmented-field
                    v-model="config.page.gradient.type"
                    :label="$t('template_builder.gradient.type')"
                    :options="gradientTypeOptions"
                  />
                  <template-builder-range-field
                    v-if="config.page.gradient.type === 'linear'"
                    v-model="config.page.gradient.angle"
                    :label="$t('template_builder.gradient.angle')"
                    :min="0"
                    :max="360"
                    :step="5"
                    unit="°"
                  />
                  <template-builder-color-field v-model="config.page.gradient.from" :label="$t('template_builder.gradient.from')" />
                  <template-builder-toggle-field v-model="config.page.gradient.useVia" :label="$t('template_builder.gradient.use_via')" />
                  <template-builder-color-field
                    v-if="config.page.gradient.useVia"
                    v-model="config.page.gradient.via"
                    :label="$t('template_builder.gradient.via')"
                  />
                  <template-builder-color-field v-model="config.page.gradient.to" :label="$t('template_builder.gradient.to')" />
                </template>

                <template v-if="config.page.backgroundMode === 'image'">
                  <template-builder-image-field v-model="config.page.backgroundImage" :label="$t('template_builder.image.label')" />
                  <template v-if="config.page.backgroundImage">
                    <template-builder-segmented-field
                      v-model="config.page.backgroundImageSize"
                      :label="$t('template_builder.image.size')"
                      :options="imageSizeOptions"
                    />
                    <template-builder-range-field
                      v-model="config.page.backgroundOverlay"
                      :label="$t('template_builder.image.overlay')"
                      :min="0"
                      :max="90"
                      unit="%"
                    />
                  </template>
                </template>

                <template v-else>
                  <template-builder-segmented-field
                    v-model="config.page.pattern"
                    :label="$t('template_builder.fields.pattern')"
                    :options="patternOptions"
                    :columns="4"
                  />
                  <template-builder-color-field
                    v-if="config.page.pattern !== 'none'"
                    v-model="config.page.patternColor"
                    :label="$t('template_builder.fields.pattern_color')"
                  />
                </template>
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.bubble')">
                <template-builder-range-field
                  v-model="config.bubble.fontSize"
                  :label="$t('template_builder.fields.font_size')"
                  :min="13"
                  :max="28"
                  unit="px"
                />
                <template-builder-range-field
                  v-model="config.bubble.lineHeight"
                  :label="$t('template_builder.fields.line_height')"
                  :min="1.2"
                  :max="2.2"
                  :step="0.05"
                />
                <template-builder-range-field
                  v-model="config.bubble.radius"
                  :label="$t('template_builder.fields.radius')"
                  :min="0"
                  :max="32"
                  unit="px"
                />
                <template-builder-segmented-field
                  v-model="config.bubble.padding"
                  :label="$t('template_builder.fields.padding')"
                  :options="bubblePaddingOptions"
                />
                <template-builder-segmented-field
                  v-model="config.bubble.tail"
                  :label="$t('template_builder.fields.tail')"
                  :options="bubbleTailOptions"
                />
                <template-builder-range-field
                  v-model="config.bubble.tailRadius"
                  :label="$t(config.bubble.tail === 'tail' ? 'template_builder.fields.tail_radius_grouped' : 'template_builder.fields.tail_radius')"
                  :min="0"
                  :max="32"
                  unit="px"
                />
                <template-builder-toggle-field v-model="config.bubble.shadow" :label="$t('template_builder.fields.shadow')" />

                <p class="pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {{ $t('template_builder.fields.left_bubble') }}
                </p>
                <template-builder-color-field v-model="config.bubble.left.background" :label="$t('template_builder.fields.background')" />
                <template-builder-color-field v-model="config.bubble.left.text" :label="$t('template_builder.fields.text')" />
                <template-builder-color-field v-model="config.bubble.left.border" :label="$t('template_builder.fields.border')" />

                <p class="pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {{ $t('template_builder.fields.right_bubble') }}
                </p>
                <template-builder-color-field v-model="config.bubble.right.background" :label="$t('template_builder.fields.background')" />
                <template-builder-color-field v-model="config.bubble.right.text" :label="$t('template_builder.fields.text')" />
                <template-builder-color-field v-model="config.bubble.right.border" :label="$t('template_builder.fields.border')" />
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.names')">
                <template-builder-range-field
                  v-model="config.name.fontSize"
                  :label="$t('template_builder.fields.font_size')"
                  :min="9"
                  :max="20"
                  unit="px"
                />
                <template-builder-toggle-field v-model="config.name.uppercase" :label="$t('template_builder.fields.uppercase')" />
                <template-builder-segmented-field
                  v-model="config.name.position"
                  :label="$t('template_builder.fields.name_position')"
                  :options="namePositionOptions"
                />
                <div>
                  <span class="block text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                    {{ $t('template_builder.fields.name_colors') }}
                  </span>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <div
                      v-for="(_, index) in config.name.colors"
                      :key="index"
                      class="relative group/color"
                    >
                      <input
                        v-model="config.name.colors[index]"
                        type="color"
                        :aria-label="`${$t('template_builder.fields.name_colors')} ${index + 1}`"
                        class="w-8 h-8 p-0 border border-slate-200 dark:border-slate-600 rounded-md cursor-pointer bg-transparent"
                      >
                      <button
                        v-if="config.name.colors.length > 1"
                        type="button"
                        class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-slate-700 text-white text-[10px] leading-none hidden group-hover/color:flex items-center justify-center"
                        :aria-label="$t('buttons.delete')"
                        @click="removeNameColor(index)"
                      >
                        ×
                      </button>
                    </div>
                    <button
                      v-if="config.name.colors.length < maxNameColors"
                      type="button"
                      class="w-8 h-8 rounded-md border border-dashed border-slate-300 dark:border-slate-600 text-slate-400 hover:text-indigo-600 hover:border-indigo-400"
                      :aria-label="$t('template_builder.add_color')"
                      @click="addNameColor"
                    >
                      +
                    </button>
                  </div>
                  <p class="mt-1 text-[11px] text-slate-400">
                    {{ $t('template_builder.hints.name_colors') }}
                  </p>
                </div>
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.system')">
                <template-builder-segmented-field
                  v-model="config.system.style"
                  :label="$t('template_builder.fields.system_style')"
                  :options="systemStyleOptions"
                />
                <template-builder-color-field v-model="config.system.background" :label="$t('template_builder.fields.background')" />
                <template-builder-color-field v-model="config.system.text" :label="$t('template_builder.fields.text')" />
                <template-builder-color-field v-model="config.system.border" :label="$t('template_builder.fields.border')" />
                <template-builder-range-field
                  v-model="config.system.radius"
                  :label="$t('template_builder.fields.radius')"
                  :min="0"
                  :max="32"
                  unit="px"
                />
                <template-builder-toggle-field v-model="config.system.italic" :label="$t('template_builder.fields.italic')" />
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.meta')">
                <template-builder-color-field v-model="config.meta.leftText" :label="$t('template_builder.fields.meta_left')" />
                <template-builder-color-field v-model="config.meta.rightText" :label="$t('template_builder.fields.meta_right')" />
                <template-builder-toggle-field v-model="config.meta.divider" :label="$t('template_builder.fields.divider')" />
                <template-builder-toggle-field
                  v-if="config.meta.divider"
                  v-model="config.meta.dashed"
                  :label="$t('template_builder.fields.dashed')"
                />
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.avatar')">
                <template-builder-range-field
                  v-model="config.avatar.size"
                  :label="$t('template_builder.fields.size')"
                  :min="28"
                  :max="64"
                  unit="px"
                />
                <template-builder-color-field v-model="config.avatar.background" :label="$t('template_builder.fields.background')" />
                <template-builder-color-field v-model="config.avatar.border" :label="$t('template_builder.fields.border')" />
                <template-builder-toggle-field v-model="config.avatar.rounded" :label="$t('template_builder.fields.rounded')" />
                <template-builder-emoji-field v-model="config.avatar.fallbackEmojis" :label="$t('template_builder.fields.fallback_emojis')" />
              </template-builder-section>

              <template-builder-section :title="$t('template_builder.sections.reactions')">
                <template-builder-toggle-field v-model="config.reactions.enabled" :label="$t('template_builder.fields.reactions_enabled')" />
                <template v-if="config.reactions.enabled">
                  <template-builder-range-field
                    v-model="config.reactions.chance"
                    :label="$t('template_builder.fields.reaction_chance')"
                    :min="1"
                    :max="50"
                    unit="%"
                  />
                  <template-builder-color-field v-model="config.reactions.background" :label="$t('template_builder.fields.background')" />
                  <template-builder-color-field v-model="config.reactions.border" :label="$t('template_builder.fields.border')" />
                  <template-builder-emoji-field v-model="config.reactions.emojis" :label="$t('template_builder.fields.reaction_emojis')" />
                </template>
              </template-builder-section>
            </aside>

            <!-- Preview -->
            <section
              class="flex-1 min-w-0 flex-col bg-slate-100 dark:bg-slate-900"
              :class="mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                <div class="flex items-center gap-2 min-w-0">
                  <div class="flex items-center p-0.5 rounded-lg bg-slate-200 dark:bg-slate-800">
                    <button
                      v-for="source in previewSources"
                      :key="source"
                      type="button"
                      class="text-xs font-medium px-3 py-1 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      :class="previewSource === source
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'"
                      :disabled="source === 'book' && !totalLines"
                      @click="previewSource = source"
                    >
                      {{ $t(`template_builder.sources.${source}`) }}
                    </button>
                  </div>
                  <span class="hidden md:inline text-xs text-slate-500 dark:text-slate-400 truncate">
                    {{ previewHint }}
                  </span>
                </div>
                <div class="hidden sm:flex items-center p-0.5 rounded-lg bg-slate-200 dark:bg-slate-800">
                  <button
                    v-for="device in devices"
                    :key="device"
                    type="button"
                    class="text-xs font-medium px-3 py-1 rounded-md transition-colors"
                    :class="previewDevice === device
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'"
                    @click="previewDevice = device"
                  >
                    {{ $t(`template_builder.devices.${device}`) }}
                  </button>
                </div>
              </div>
              <div class="flex-1 min-h-0 flex justify-center p-2 sm:p-4 overflow-auto">
                <template-builder-preview
                  :html="previewHtml"
                  class="transition-[width] duration-300"
                  :class="previewDevice === 'mobile' ? 'w-[390px] max-w-full' : 'w-full'"
                />
              </div>
            </section>
          </div>

          <!-- Footer -->
          <div class="px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-700 flex flex-wrap items-center gap-2 flex-shrink-0">
            <button
              type="button"
              class="px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50"
              :disabled="templateStore.isSaving"
              @click="resetConfig"
            >
              {{ $t('template_builder.reset') }}
            </button>

            <p
              v-if="templateStore.isLimitReached"
              class="text-xs text-amber-600 dark:text-amber-400 order-last w-full sm:order-none sm:w-auto sm:flex-1 sm:min-w-0"
            >
              {{ $t('template_builder.limits.reached') }}
            </p>

            <div class="flex items-center gap-2 ml-auto">
              <button
                v-if="editingId"
                type="button"
                class="px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl transition-colors disabled:opacity-50"
                :disabled="isBusy || templateStore.isLimitReached"
                :title="templateStore.isLimitReached ? $t('template_builder.limits.reached') : undefined"
                @click="saveTemplate(true)"
              >
                {{ $t('template_builder.saved.save_as_new') }}
              </button>
              <button
                type="button"
                class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors flex items-center disabled:opacity-50"
                :disabled="isBusy || isCreateBlocked"
                :title="isCreateBlocked ? $t('template_builder.limits.reached') : undefined"
                @click="saveTemplate(false)"
              >
                <svg
                  v-if="templateStore.isSaving"
                  class="w-4 h-4 mr-2 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4" />
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {{ editingId ? $t('template_builder.saved.save_changes') : $t('template_builder.save') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <modal-confirm-component
    v-model="isDeleteConfirmOpen"
    :title="$t('template_builder.saved.delete_title')"
    :message="$t('template_builder.saved.delete_message', { name: templateToDelete?.label ?? '' })"
    :is-loading="isDeleting"
    z-index-class="z-[60]"
    @confirm="confirmDelete"
  />
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { TemplateBuilderDemoSpeaker } from '@/utils/templateBuilderDemo'
import type { TemplateList } from '@/types/template'
import type {
  CustomTemplateResponse,
  TemplateGenerationState,
  TemplateBuilderConfig,
  TemplateBuilderPresetId
} from '@/types/templateBuilder'

type MobilePane = 'settings' | 'preview'
type PreviewDevice = 'desktop' | 'mobile'
type PreviewSource = 'demo' | 'book'

const DRAFT_STORAGE_KEY = TEMPLATE_BUILDER_DRAFT_KEY
/** The preview renders only the start of the book, so it reacts quickly even for long books */
const PREVIEW_LINES_LIMIT = 80
const PREVIEW_DEBOUNCE_MS = 250

const isOpen = defineModel<boolean>({ required: true })

const emit = defineEmits<{
  saved: [template: CustomTemplateResponse]
  /** Value of a deleted template, so the parent can drop it if it was selected */
  deleted: [value: string]
}>()

const { t, tm, rt } = useI18n()
const templateStore = useTemplateStore()
const bookModelStore = useBookModelStore()

const presets = Object.keys(TEMPLATE_BUILDER_PRESETS) as TemplateBuilderPresetId[]
const fonts = Object.keys(TEMPLATE_BUILDER_FONTS)
const gradientSwatches = TEMPLATE_BUILDER_GRADIENT_SWATCHES

const toOptions = <T extends string>(values: readonly T[], prefix: string): { value: T; label: string }[] =>
  values.map(value => ({ value, label: t(`${prefix}.${value}`) }))

const backgroundModeOptions = computed(() => toOptions(TEMPLATE_BUILDER_BACKGROUND_MODES, 'template_builder.background_modes'))
const gradientTypeOptions = computed(() => toOptions(TEMPLATE_BUILDER_GRADIENT_TYPES, 'template_builder.gradient.types'))
const imageSizeOptions = computed(() => toOptions(TEMPLATE_BUILDER_IMAGE_SIZES, 'template_builder.image.sizes'))
// The AI-drawn wallpaper cannot be made here, only kept or switched off
const patternOptions = computed(() => toOptions(
  TEMPLATE_BUILDER_PATTERNS.filter(value => value !== 'custom' || sanitizeTemplatePatternSvg(config.value.page.patternSvg)),
  'template_builder.patterns'
))
const bubblePaddingOptions = computed(() => toOptions(TEMPLATE_BUILDER_BUBBLE_PADDINGS, 'template_builder.paddings'))
const bubbleTailOptions = computed(() => toOptions(TEMPLATE_BUILDER_BUBBLE_TAILS, 'template_builder.tails'))
const namePositionOptions = computed(() => toOptions(TEMPLATE_BUILDER_NAME_POSITIONS, 'template_builder.name_positions'))
const systemStyleOptions = computed(() => toOptions(TEMPLATE_BUILDER_SYSTEM_STYLES, 'template_builder.system_styles'))

type GradientSwatch = (typeof TEMPLATE_BUILDER_GRADIENT_SWATCHES)[number]

const swatchCss = (swatch: GradientSwatch): string => {
  const stops = swatch.useVia ? [swatch.from, swatch.via, swatch.to] : [swatch.from, swatch.to]
  return `linear-gradient(135deg, ${stops.join(', ')})`
}

// A swatch sets only the colours: the chosen type and angle stay
const applyGradientSwatch = (swatch: GradientSwatch): void => {
  Object.assign(config.value.page.gradient, swatch)
}
const fontWeights = [400, 500, 600, 700] as const
const mobilePanes: MobilePane[] = ['settings', 'preview']
const devices: PreviewDevice[] = ['desktop', 'mobile']
const previewSources: PreviewSource[] = ['demo', 'book']
const maxNameColors = 9

const config = ref<TemplateBuilderConfig>(createDefaultTemplateBuilderConfig())
const templateName = ref('')
const nameError = ref('')
const mobilePane = ref<MobilePane>('settings')
const previewDevice = ref<PreviewDevice>('desktop')
const previewSource = ref<PreviewSource>('demo')

/* ===== Saved templates: open for editing, save changes, delete ===== */

/** Id of the saved template open in the constructor, null for a new one */
const editingId = ref<number | null>(null)
const loadingValue = ref<string | null>(null)
const isDeleting = ref(false)
const isDeleteConfirmOpen = ref(false)
const templateToDelete = ref<TemplateList | null>(null)

const editingValue = computed(() => (editingId.value === null ? null : `custom-${editingId.value}`))
const editingLabel = computed(() =>
  templateStore.customTemplates.find(item => item.value === editingValue.value)?.label ?? templateName.value
)
/** The main button creates a template only when nothing is open; editing (PUT) is always allowed */
const isCreateBlocked = computed(() => editingId.value === null && templateStore.isLimitReached)

// The limits may have changed in another tab, so they are asked again on every opening
watch(isOpen, (open) => {
  if (!open) return
  templateStore.fetchLimits()
  generation.fetchOptions()
}, { immediate: true })

/* ===== Generation with an LLM: applying the result ===== */

const generation = useTemplateGenerationStore()

/** The applied generation and the design it replaced, for "Undo" */
const generationResult = ref<{ summary: string; previous: TemplateBuilderConfig } | null>(null)
/** The "result is ready" toast is shown once per request while the constructor is closed */
let announcedRequestId: string | null = null

const applyGeneration = (state: TemplateGenerationState): void => {
  if (state.status !== 'completed' || !state.config) {
    toast.error(t('template_builder.generate.errors.failed'), state.detail ? { description: state.detail } : {})
    return
  }

  const previous = cloneTemplateBuilderConfig(config.value)
  config.value = mergeTemplateBuilderConfig(state.config)
  generationResult.value = { summary: state.summary ?? '', previous }
  mobilePane.value = 'preview'
}

const finishedGeneration = computed(() => generation.result)

watch([finishedGeneration, isOpen], ([finished, open]): void => {
  if (!finished) return

  // A failure needs no constructor: report it at once
  if (finished.status === 'failed' || open) {
    const state = generation.takeResult()
    if (state) applyGeneration(state)
    return
  }

  // A design is applied only in the open constructor; until then it waits in the store
  if (announcedRequestId !== finished.request_id) {
    announcedRequestId = finished.request_id
    toast.success(t('template_builder.generate.ready_closed'))
  }
}, { immediate: true })

/** Brings back the design that was open before the generation; the name is never touched */
const undoGeneration = (): void => {
  if (!generationResult.value) return
  config.value = generationResult.value.previous
  generationResult.value = null
}

// A generation started before a page reload is picked up again
onMounted((): void => generation.resume())

const isBusy = computed(() => templateStore.isSaving || isDeleting.value || loadingValue.value !== null)

/* ===== Draft: survives closing the modal and reloading the page ===== */

const restoreDraft = (): void => {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY)
    if (!raw) return
    const draft = JSON.parse(raw) as { name?: unknown; config?: unknown; editingId?: unknown }
    config.value = mergeTemplateBuilderConfig(draft.config)
    templateName.value = typeof draft.name === 'string' ? draft.name : ''
    editingId.value = typeof draft.editingId === 'number' ? draft.editingId : null
  } catch {
    localStorage.removeItem(DRAFT_STORAGE_KEY)
  }
}

const saveDraft = (): void => {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
      name: templateName.value,
      config: config.value,
      editingId: editingId.value
    }))
  } catch {
    // Storage may be full or disabled, the draft is just not kept then
  }
}

const clearDraft = (): void => {
  localStorage.removeItem(DRAFT_STORAGE_KEY)
}

onMounted(restoreDraft)

/* ===== Generated HTML and preview ===== */

const generatedHtml = ref(buildTemplateHtml(config.value))
let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch([config, templateName, editingId], () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    generatedHtml.value = buildTemplateHtml(config.value)
    saveDraft()
  }, PREVIEW_DEBOUNCE_MS)
}, { deep: true })

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})

const totalLines = computed(() => bookModelStore.bookModel?.lines?.length ?? 0)

const previewHint = computed(() => {
  if (previewSource.value === 'demo') return t('template_builder.preview_demo')
  return totalLines.value > PREVIEW_LINES_LIMIT
    ? t('template_builder.preview_limited', { count: PREVIEW_LINES_LIMIT, total: totalLines.value })
    : t('template_builder.preview_full')
})

/* `tm` gives the raw (compiled) messages of the current locale, `rt` turns each into text */
type RawMessage = Parameters<typeof rt>[0]

const readMessage = (value: unknown): string => (value ? rt(value as RawMessage) : '')

const demoBook = computed(() => {
  const raw = tm('template_builder.demo') as unknown as {
    title?: unknown
    names?: Record<string, unknown>
    lines?: Record<string, unknown>[]
  }

  return buildTemplateBuilderDemoBook({
    title: readMessage(raw.title),
    names: {
      kraiolla: readMessage(raw.names?.kraiolla),
      spatifablax: readMessage(raw.names?.spatifablax),
      jenny: readMessage(raw.names?.jenny)
    },
    lines: (raw.lines ?? []).map((line) => {
      const speaker = readMessage(line.speaker)
      const remark = readMessage(line.remark)
      return {
        ...(speaker ? { speaker: speaker as TemplateBuilderDemoSpeaker } : {}),
        text: readMessage(line.text),
        ...(remark ? { remark } : {})
      }
    })
  })
})

/** JSON that cannot close the <script> tag it is put into */
const safeJson = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c')

const previewHtml = computed(() => {
  const model = bookModelStore.bookModel
  const data = previewSource.value === 'book' && model?.lines?.length
    ? { ...model, lines: model.lines.slice(0, PREVIEW_LINES_LIMIT) }
    : demoBook.value

  return generatedHtml.value
    .replace(/\{\{\s*title\s*\}\}/g, () => templateName.value || 'Preview')
    .replace(/\{\{\s*json_data\s*\}\}/g, () => safeJson(data))
})

/* ===== Actions ===== */

// The user's picture survives a preset change: presets are about colours, not about the picture.
// A gradient comes from the preset, so it matches the new colours
const applyPreset = (preset: TemplateBuilderPresetId): void => {
  const { backgroundMode, backgroundImage, backgroundImageSize, backgroundOverlay } = config.value.page
  const next = createDefaultTemplateBuilderConfig(preset)
  if (backgroundImage) {
    Object.assign(next.page, { backgroundImage, backgroundImageSize, backgroundOverlay })
    if (backgroundMode === 'image') next.page.backgroundMode = 'image'
  }
  config.value = next
}

const resetConfig = (): void => {
  config.value = createDefaultTemplateBuilderConfig()
  templateName.value = ''
  nameError.value = ''
  editingId.value = null
  generationResult.value = null
  clearDraft()
}

/** Leaves the saved template and starts a new one from the default preset */
const startNewTemplate = (): void => {
  resetConfig()
}

const openSavedTemplate = async (template: TemplateList): Promise<void> => {
  const id = parseCustomTemplateId(template.value)
  if (id === null) return

  loadingValue.value = template.value
  try {
    const details = await templateStore.fetchCustomTemplate(id)
    config.value = mergeTemplateBuilderConfig(details.config)
    generationResult.value = null
    templateName.value = details.name || template.label
    nameError.value = ''
    editingId.value = id
    mobilePane.value = 'settings'
  } catch (err: unknown) {
    if (getApiErrorStatus(err) === 404) {
      // Deleted in another tab: drop it from the list
      toast.error(t('template.not_found'))
      await templateStore.fetchTemplates()
      return
    }
    const message = getApiErrorMessage(err)
    toast.error(t('template_builder.saved.errors.load'), message ? { description: message } : {})
  } finally {
    loadingValue.value = null
  }
}

const askDelete = (template: TemplateList): void => {
  templateToDelete.value = template
  isDeleteConfirmOpen.value = true
}

const confirmDelete = async (): Promise<void> => {
  const template = templateToDelete.value
  const id = template ? parseCustomTemplateId(template.value) : null
  if (!template || id === null) return

  isDeleting.value = true
  try {
    await templateStore.deleteCustomTemplate(id)
    // The settings stay in the constructor, now as a new unsaved template
    if (editingId.value === id) editingId.value = null
    toast.success(t('template_builder.saved.deleted'))
    emit('deleted', template.value)
    isDeleteConfirmOpen.value = false
    templateToDelete.value = null
  } catch (err: unknown) {
    if (getApiErrorStatus(err) === 404) {
      // Already gone: the result is the same as a successful delete
      await Promise.all([templateStore.fetchTemplates(), templateStore.fetchLimits()])
      if (editingId.value === id) editingId.value = null
      emit('deleted', template.value)
      isDeleteConfirmOpen.value = false
      templateToDelete.value = null
      return
    }
    const message = getApiErrorMessage(err)
    toast.error(t('template_builder.saved.errors.delete'), message ? { description: message } : {})
  } finally {
    isDeleting.value = false
  }
}

const addNameColor = (): void => {
  if (config.value.name.colors.length < maxNameColors) {
    config.value.name.colors.push('#64748b')
  }
}

const removeNameColor = (index: number): void => {
  if (config.value.name.colors.length > 1) {
    config.value.name.colors.splice(index, 1)
  }
}

const validateName = (): boolean => {
  const name = templateName.value.trim()
  if (name.length < 2) {
    nameError.value = t('template_builder.errors.name_required')
    mobilePane.value = 'settings'
    return false
  }
  nameError.value = ''
  return true
}

watch(templateName, () => {
  if (nameError.value) nameError.value = ''
})

/** Updates the open saved template, or creates a new one (always when `asNew`) */
const saveTemplate = async (asNew: boolean): Promise<void> => {
  if (!validateName()) return
  if ((asNew || editingId.value === null) && templateStore.isLimitReached) return

  const payload = {
    name: templateName.value.trim(),
    config: config.value
  }

  try {
    const saved = editingId.value !== null && !asNew
      ? await templateStore.updateCustomTemplate(editingId.value, payload)
      : await templateStore.saveCustomTemplate(payload)

    toast.success(t('template_builder.success'))
    // Keep the saved template open, so the next opening continues editing it
    editingId.value = parseCustomTemplateId(saved.value)
    emit('saved', saved)
    isOpen.value = false
  } catch (err: unknown) {
    if (getApiErrorStatus(err) === 404 && editingId.value !== null && !asNew) {
      // The edited template was deleted elsewhere: the settings stay, the next save creates a new one
      editingId.value = null
      await templateStore.fetchTemplates()
      toast.error(t('template.not_found'), { description: t('template_builder.errors.save_as_new') })
      return
    }
    const message = getApiErrorMessage(err)
    toast.error(t('template_builder.errors.save'), message ? { description: message } : {})
  }
}

const closeModal = (): void => {
  if (!templateStore.isSaving && !isDeleting.value) {
    isOpen.value = false
  }
}

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && isOpen.value && !isDeleteConfirmOpen.value) closeModal()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border-radius: 9999px;
}
</style>
