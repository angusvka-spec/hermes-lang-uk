const staticTranslations = /*__STATIC_CATALOG__*/

// Ukrainian structured and conditional labels, using the official Desktop SDK.
// This plugin only registers locale data. It requests no capabilities and uses
// no network, filesystem, model, clipboard, or gateway APIs.
const plural = (n, one, few, many) => {
  const category = new Intl.PluralRules('uk').select(Number(n))
  return category === 'one' ? one : category === 'few' ? few : many
}

const sessionIntros = [
  'Опишіть, що потрібно зробити. Можете додати файл або навести приклад.',
  'Поставте запитання або опишіть завдання своїми словами.',
  'Розкажіть, з чого почнемо. Можете одразу додати потрібні матеріали.'
]

const structuredTranslations = {
  intro: { stock: { none: sessionIntros }, custom: () => sessionIntros },
  composer: {
    newSessionPlaceholders: [
      'Що потрібно зробити?', 'Дайте Hermes завдання', 'Про що хочете запитати?',
      'Опишіть, що вам потрібно', 'З чого почнемо?', 'Поставте запитання', 'Опишіть мету'
    ],
    followUpPlaceholders: [
      'Напишіть уточнення', 'Додайте відомості', 'Уточніть запит',
      'Який наступний крок?', 'Продовжмо', 'Розвиньмо цю думку', 'Скоригуйте або продовжте'
    ]
  },
  catalog: { toolsets: { callCount: (count, calls) => `${count} ${plural(calls, 'виклик', 'виклики', 'викликів')}` } },
  connectorsPage: { tools: {
    conflictBody: (theyOff, theyOn) => {
      const changes = []
      if (theyOff > 0) changes.push(`вимкнено ${theyOff} ${plural(theyOff, 'інструмент', 'інструменти', 'інструментів')}, які у вас увімкнені`)
      if (theyOn > 0) changes.push(`залишено увімкненими ${theyOn} ${plural(theyOn, 'інструмент', 'інструменти', 'інструментів')}, які ви вимкнули`)
      return `${changes.length ? `Паралельно ${changes.join('; ')}. ` : ''}Ваші зміни залишаються на екрані; нічого не записано.`
    }
  } },
  settings: {
    plugins: { installModal: { skillsReady: names => names.length === 1 ? `Навичка «${names[0]}» готова` : `Готово навичок: ${names.length}` } },
    model: { moaReferenceToggle: (enabled, index) => `${enabled ? 'Вимкнути' : 'Увімкнути'} опорну відповідь ${index}` },
    billing: { errors: {
      rateLimited: { message: mins => `Зараз забагато спроб списання${mins > 0 ? `; повторіть приблизно через ${mins} хв` : ''}. Це не помилка платежу.` },
      stripeUnavailable: { message: mins => `У Stripe виникли проблеми — ${mins > 0 ? `повторіть приблизно через ${mins} хв` : 'повторіть згодом'}` }
    } }
  },
  skills: {
    toggleToolset: (label, enabled) => `${enabled ? 'Увімкнути' : 'Вимкнути'} набір інструментів «${label}»`,
    plugins: { uninstallConfirmBody: (_name, profile) => `Файли плагіна буде видалено з профілю «${profile}» разом із його компонентом Desktop. Плагін можна будь-коли встановити знову з каталогу або Git.` },
    hub: { installBlockedMessage: (findings, unverified) => `Перевірка безпеки позначила ${findings > 0 ? `${findings} ${plural(findings, 'пункт', 'пункти', 'пунктів')}` : 'ризиковані шаблони'} для перегляду${unverified ? '; також навичка походить із неперевіреного джерела' : ''}. Перегляньте результати перевірки, перш ніж вирішувати, чи довіряєте автору.` }
  },
  commandCenter: {
    pets: { toggleFailed: enabled => `Не вдалося ${enabled ? 'увімкнути' : 'вимкнути'} улюбленця.` },
    generatePet: { hatchRow: (_state, done, total) => `Створення кадру ${done} з ${total}…` }
  },
  webhooks: { toggleFailed: (name, enabled) => `Не вдалося ${enabled ? 'увімкнути' : 'вимкнути'} вебхук «${name}»` },
  sidebar: { projects: {
    branchOff: () => ({ before: 'створити відгалуження від ', after: '' }),
    toggle: (label, open) => `${open ? 'Показати' : 'Приховати'} сеанси «${label}»`
  } },
  assistant: { thread: { errorCodes: {
    upstream_rate_limit: { title: (_provider, model) => `${model || 'Ця модель'} зараз зайнята` },
    context_overflow: { body: (_provider, model) => `Розмова більше не вміщується у вікні контексту ${model ? `моделі ${model}` : 'моделі'}. Стисніть її, щоб продовжити.` },
    model_not_found: { title: (_provider, model) => `${model || 'Ця модель'} недоступна` },
    truncated: { body: (_provider, model) => `${model || 'Модель'} зупинилася, не завершивши відповідь. Продовжте з місця зупинки.` }
  } } },
  desktop: { yoloSystem: active => `Режим YOLO ${active ? 'увімкнено' : 'вимкнено'} для поточного сеансу` },
  ui: { sidebar: { toggle: open => `${open ? 'Показати' : 'Приховати'} бічну панель` } }
}

// Labels introduced in Hermes 1.1.2.
const structuredAdditions = {
  simplifiedAgents: {
    chatCount: (n) => `${n} ${plural(n, 'чат', 'чати', 'чатів')}`
  },
  notifications: {
    errors: {
      errorPage: (status) => status === null ? 'Сервер повернув помилку. Спробуйте ще раз.' : `Сервер повернув помилку (${status}). Спробуйте ще раз.`
    },
    voice: {
      authFallbackToNous: (engine, account, vendor, fromKey) => `${fromKey ? `API-ключ ${vendor}` : `План ${account}`} не зміг обслужити цей виклик ${engine}, тому він працює за ваші кредити Nous (оплата за секунду).`,
      subscriptionRefused: (engine, account, vendor, hasKey) => `${engine} не вдалося запустити з планом ${account}: голосовий ліміт вичерпано або голос не входить до плану. ${hasKey ? `Перемкніть ${engine} на свій API-ключ ${vendor}` : `Додайте API-ключ ${vendor}`}, щоб продовжити розмову.`
    }
  },
  promptNotices: {
    sessionCommands: {
      titleSet: (title, queued) => `Назву сеансу встановлено: ${title}${queued ? ' (у черзі, поки сеанс запускається)' : ''}`
    }
  },
  freePlanLimit: {
    body: (time) => `${time ? `Безплатний ліміт оновиться о ${time}. ` : ''}Плани від $20 на місяць: використання будь-якої моделі в межах плану та Hermes у хмарі, який працює, навіть коли комп'ютер вимкнено.`,
    status: (time) => time ? `Безплатний ліміт вичерпано · Оновиться о ${time}` : 'Безплатний ліміт вичерпано'
  },
  settings: {
    backup: {
      pitchPoints: [`Завжди на зв'язку: агенти працюють, відповідають і виконують заплановані завдання, навіть коли цей комп'ютер спить або вимкнений.`, 'Зручно з телефона: спілкуйтеся з тими самими агентами, з усією історією, у мобільному застосунку.', 'Ті самі агенти всюди: комп\'ютер, браузер і телефон працюють з одним місцем.', 'Ваш комп\'ютер не змінюється: агенти копіюються, а не переміщуються.'],
      copyAgents: (count, cloud) => `Скопіювати ${count} ${plural(count, 'агента', 'агентів', 'агентів')} у ${cloud}`
    }
  },
  skills: {
    plugins: {
      restartRequiredBanner: (count, names) => count === 1 ? `Щоб ${names} запрацював, перезапустіть Hermes.` : `Щоб плагіни (${count}) запрацювали, перезапустіть Hermes: ${names}.`
    }
  },
  sidebar: {
    row: {
      statusDelegatingAdvanced: (count) => `${count} ${plural(count, 'підагент', 'підагенти', 'підагентів')}`,
      popoverWorkingSimple: (count) => `Пише відповідь · виконується ${count} ${plural(count, 'завдання', 'завдання', 'завдань')}`,
      popoverWorkingAdvanced: (count) => `Пише відповідь · ${count} ${plural(count, 'підагент працює', 'підагенти працюють', 'підагентів працюють')}`,
      popoverDelegatingSimple: (count) => `Завершення · залишилося ${count} ${plural(count, 'завдання', 'завдання', 'завдань')}`,
      popoverDelegatingAdvanced: (count) => `${count} ${plural(count, 'підагент працює', 'підагенти працюють', 'підагентів працюють')}`,
      srDelegatingSimple: (count) => `відповідь готова, ще виконується ${count} ${plural(count, 'завдання', 'завдання', 'завдань')}`,
      srDelegatingAdvanced: (count) => `відповідь готова, ще ${count} ${plural(count, 'підагент працює', 'підагенти працюють', 'підагентів працюють')}`
    }
  },
  composer: {
    voiceAccessNous: (held) => held ? 'Кредити Nous: доступні (платний обліковий запис Nous)' : 'Кредити Nous: недоступні (потрібен платний обліковий запис Nous)',
    portalPlaceholders: [(agent) => `Запитайте щось у ${agent}`, (agent) => `Дайте завдання ${agent}`, (agent) => `Автоматизуйте щось разом із ${agent}`]
  },
  statusStack: {
    coding: {
      sessionBranches: (count) => `${count} ${plural(count, 'гілка', 'гілки', 'гілок')}`
    }
  },
  updates: {
    wait: {
      preflightHeading: (count) => `Виконується ${count} ${plural(count, 'активне завдання', 'активні завдання', 'активних завдань')}`,
      forceConfirmBody: (count) => `Це перерве ${count} ${plural(count, 'завдання', 'завдання', 'завдань')}, щоб сервер міг перезапуститися негайно.`,
      pillHint: (count) => count > 0 ? `очікування · ${count}` : 'очікування'
    }
  },
  shell: {
    modelMenu: {
      signInExpired: (provider) => provider ? `Термін дії входу в ${provider} минув` : 'Термін дії входу минув'
    }
  },
  assistant: {
    thread: {
      work: {
        connected: (name) => name ? `${name} підключено` : 'Підключено',
        couldNotConnect: (name) => name ? `Не вдалося підключити ${name}` : 'Не вдалося підключити',
        skipped: (name) => name ? `${name} пропущено` : 'Пропущено'
      },
      errorCodes: {
        data_policy_denied: {
          body: (provider, model) => `У чаті є результат із підключеного застосунку. ${model || 'Ця модель'} у ${provider} може навчатися на ваших даних, тому Hermes його не надіслав. Виберіть іншу модель або почніть новий чат.`
        }
      }
    }
  },
  desktop: {
    machineUnreachable: (machine) => machine ? `${machine}: немає зв'язку` : `Немає зв'язку з комп'ютером`
  },
  redesign: {
    agentOverview: {
      // A plain string: the redesigned shell ignores functions from packs.
      needsSetupSummary: 'Потрібно налаштувати: {0} (інших: {1})'
    }
  }
}

const mergeCatalog = (base, overrides) => {
  const result = { ...base }
  for (const [key, value] of Object.entries(overrides)) {
    result[key] = value && typeof value === 'object' && !Array.isArray(value)
      ? mergeCatalog(base?.[key] || {}, value) : value
  }
  return result
}
export const translations = mergeCatalog(
  mergeCatalog(staticTranslations, structuredTranslations), structuredAdditions
)

export default {
  id: 'hermes-lang-uk',
  name: 'Український інтерфейс Hermes',
  capabilities: [],
  register(ctx) {
    ctx.i18n.registerAppLocale('uk', {
      endonym: 'Українська', englishName: 'Ukrainian', rtl: false, translations
    })
  }
}
