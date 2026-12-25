<script setup lang="ts">
import type { CountryCode } from 'libphonenumber-js'

interface CountryOption {
  code: CountryCode | ''
  flag: string
  prefix: string
  name: string
}

const props = defineProps<{
  modelValue: CountryCode | ''
  options: CountryOption[]
  label: string
  placeholder: string
  otherLabel: string
  emptyLabel: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: CountryCode | '']
}>()

const opened = ref(false)
const query = ref('')
const activeIndex = ref(0)

const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)

const listId = useId()

const otherOption = computed<CountryOption>(() => ({
  code: '',
  flag: '🌐',
  prefix: '+',
  name: props.otherLabel
}))

const selected = computed(() =>
  props.options.find(
    country => country.code === props.modelValue
  ) || otherOption.value
)

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const filtered = computed(() => {
  const search = normalize(query.value)

  const allOptions = [
    ...props.options,
    otherOption.value
  ]

  return allOptions.filter(country =>
    normalize(country.name).includes(search) ||
    normalize(country.code).startsWith(search) ||
    country.prefix.includes(search)
  )
})

function scrollToActive() {
  nextTick(() => {
    document.getElementById(
      `${listId}-${activeIndex.value}`
    )?.scrollIntoView({
      block: 'nearest'
    })
  })
}

async function openMenu() {
  opened.value = true
  query.value = ''

  activeIndex.value = Math.max(
    0,
    filtered.value.findIndex(
      item => item.code === props.modelValue
    )
  )

  await nextTick()

  searchInput.value?.focus()
  scrollToActive()
}

function closeMenu(restoreFocus = false) {
  opened.value = false

  if (restoreFocus) {
    nextTick(() => trigger.value?.focus())
  }
}

function choose(option: CountryOption) {
  emit('update:modelValue', option.code)
  closeMenu(true)
}

function move(step: number) {
  if (!filtered.value.length) return

  activeIndex.value = Math.max(
    0,
    Math.min(
      filtered.value.length - 1,
      activeIndex.value + step
    )
  )

  scrollToActive()
}

function chooseActive() {
  const option = filtered.value[activeIndex.value]

  if (option) choose(option)
}

watch(query, () => {
  activeIndex.value = 0
  scrollToActive()
})

function handleOutside(event: PointerEvent) {
  if (!root.value?.contains(event.target as Node)) {
    closeMenu()
  }
}

function handleFocusOut(event: FocusEvent) {
  if (!root.value?.contains(event.relatedTarget as Node)) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handleOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutside)
})
</script>

<template>
  <div
    ref="root"
    class="country-picker"
    @focusout="handleFocusOut"
  >
    <button
      ref="trigger"
      type="button"
      class="country-trigger"
      :aria-label="`${label}: ${selected.name} ${selected.prefix}`"
      :aria-expanded="opened"
      aria-haspopup="listbox"
      :aria-controls="opened ? listId : undefined"
      @click="opened ? closeMenu() : openMenu()"
      @keydown.down.prevent="openMenu()"
    >
      <span class="flag">{{ selected.flag }}</span>
      <strong>{{ selected.prefix }}</strong>
      <span class="chevron" aria-hidden="true"></span>
    </button>

    <div v-if="opened" class="country-menu">

      <div class="search-container">
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          class="country-search"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          :aria-controls="listId"
          :aria-activedescendant="filtered.length
            ? `${listId}-${activeIndex}`
            : undefined"
          :aria-label="placeholder"
          :placeholder="placeholder"
          autocomplete="off"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="chooseActive"
          @keydown.esc.stop.prevent="closeMenu(true)"
        >
      </div>

      <ul
        :id="listId"
        class="country-options"
        role="listbox"
        :aria-label="label"
      >
        <li
          v-for="(country, index) in filtered"
          :id="`${listId}-${index}`"
          :key="country.code"
          role="option"
          :aria-selected="country.code === modelValue"
          :class="{ active: index === activeIndex }"
          @mouseenter="activeIndex = index"
          @mousedown.prevent
          @click="choose(country)"
        >
          <span class="flag">{{ country.flag }}</span>
          <span class="country-name">{{ country.name }}</span>
          <span class="country-code">{{ country.prefix }}</span>
        </li>
      </ul>

      <p v-if="!filtered.length" class="empty-result">
        {{ emptyLabel }}
      </p>

    </div>
  </div>
</template>

<style scoped>
.country-picker {
  position: relative;
  min-width: 0;
  width: 100%;
}

.country-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 7px;

  width: 100%;
  min-height: 46px;
  padding: 10px 12px;

  background: #fff;
  color: #39261f;
  border: 1px solid #dbcfba;
  border-radius: 7px;

  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
}

.flag {
  font-size: 20px;
  flex-shrink: 0;
}

.chevron {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.chevron::after {
  content: '';
  width: 8px;
  height: 8px;
  border-right: 1.8px solid currentColor;
  border-bottom: 1.8px solid currentColor;
  transform: translateY(-2px) rotate(45deg);
}

.country-trigger[aria-expanded="true"] .chevron::after {
  transform: translateY(2px) rotate(225deg);
}

.country-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;

  width: min(310px, calc(100vw - 80px));
  background: #fffdf7;
  color: #39261f;

  border: 1px solid #dbcfba;
  border-radius: 10px;
  box-shadow: 0 10px 30px #39261f25;

  overflow: hidden;
  z-index: 50;
}

.search-container {
  padding: 10px;
  border-bottom: 1px solid #e7ddcc;
}

.country-search {
  width: 100%;
  min-height: 42px;
  border: 1px solid #b9c6b3;
  border-radius: 7px;
  padding: 10px;
  font: inherit;
  font-size: 16px;
  background: white;
  color: #39261f;
  box-sizing: border-box;
}

.country-search:focus {
  outline: 2px solid #779171;
  outline-offset: 1px;
}

.country-options {
  list-style: none;
  padding: 5px;
  margin: 0;
  max-height: 260px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.country-options li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
}

.country-options li.active {
  background: #41653b;
  color: white;
}

.country-name {
  flex: 1;
  min-width: 0;
}

.country-code {
  font-weight: 700;
  white-space: nowrap;
}

.empty-result {
  font-size: 13px;
  padding: 8px 15px;
}
</style>
