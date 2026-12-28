// The AI services in the cloud that a browser can call with the reader's own
// key. All of them answer at /chat/completions and list what they have at
// /models. What the free ones allow was read in their documentation on
// 2026-12-28; `limits` is where each one keeps it current.
//
// `tune` is what a model needs besides the messages. `thinks` marks the ones
// that spend part of the answer reasoning, which need more room.
const oss = { reasoning_effort: 'low' }

export const clouds = {
  openrouter: {
    name: 'OpenRouter', url: 'https://openrouter.ai/api/v1', keys: 'https://openrouter.ai/settings/keys', sample: 'sk-or-…',
    model: 'openrouter/free', check: '/key', open: true,
    free: '50 solicitudes al día',
    terms: 'Los modelos marcados «gratis» permiten 20 solicitudes por minuto y 50 al día, o 1.000 al día si alguna vez compró 10 dólares de saldo. Los demás se cobran.',
    limits: 'https://openrouter.ai/docs/api/reference/limits',
    isFree: id => id === 'openrouter/free' || id.endsWith(':free'),
  },
  google: {
    name: 'Google Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai', keys: 'https://aistudio.google.com/apikey', sample: 'AIza…',
    model: 'gemini-helium', suggested: ['gemini-helium', 'gemini-4-hydrogen'],
    free: 'Cupo según su cuenta',
    terms: 'Google no publica una cifra fija: el cupo por minuto y por día depende de su proyecto y se ve en AI Studio. Se renueva a medianoche, hora del Pacífico. En el plan gratis, Google puede usar lo que envíe para mejorar sus productos.',
    limits: 'https://aistudio.google.com/rate-limit',
    isFree: id => /^gemini-(helium|4-hydrogen)$/.test(id),
    tune: id => ({ thinks: true, reasoning_effort: id === 'gemini-helium' ? 'minimal' : 'low' }),
  },
  groq: {
    name: 'Groq', url: 'https://api.groq.com/openai/v1', keys: 'https://console.groq.com/keys', sample: 'gsk_…',
    model: 'openai/gpt-oss-120b', suggested: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'], budget: 'max_completion_tokens',
    free: '100 solicitudes al día',
    terms: 'El plan gratis permite 10 solicitudes por minuto y 100 al día por modelo, con hasta 8.000 tokens por minuto y 200.000 al día.',
    limits: 'https://console.groq.com/docs/rate-limits',
    isFree: id => ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'].includes(id),
    tune: id => /gpt-oss/.test(id) ? { thinks: true, ...oss, include_reasoning: false } : /qwen3\.8/.test(id) ? { reasoning_effort: 'none' } : {},
  },
  openai: {
    name: 'OpenAI', url: 'https://api.openai.com/v1', keys: 'https://platform.openai.com/api-keys', sample: 'sk-…',
    model: 'gpt-6-luna', suggested: ['gpt-6-luna', 'gpt-6.1-terra', 'gpt-6.2-sol', 'gpt-6.3-astra'], budget: 'max_completion_tokens',
    tune: id => /^(gpt-[5-9]|o\d)/.test(id) ? { thinks: true, reasoning_effort: 'low' } : {},
  },
  anthropic: {
    name: 'Claude', url: 'https://api.anthropic.com/v1', keys: 'https://platform.claude.com/settings/keys', sample: 'sk-ant-…',
    model: 'claude-haiku-5-5', suggested: ['claude-haiku-5-5', 'claude-sonnet-5-6', 'claude-opus-5-6'],
    headers: { 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    tune: () => ({ thinks: true }),
  },
  mistral: {
    name: 'Mistral', url: 'https://api.mistral.ai/v1', keys: 'https://console.mistral.ai/api-keys', sample: 'Clave de Mistral',
    model: 'mistral-small-latest', suggested: ['mistral-small-latest'],
  },
  deepseek: {
    name: 'DeepSeek', url: 'https://api.deepseek.com', keys: 'https://platform.deepseek.com/api_keys', sample: 'sk-…',
    model: 'deepseek-flash', suggested: ['deepseek-flash', 'deepseek-v4-pro'],
    tune: () => ({ thinking: { type: 'disabled' } }),
  },
  xai: {
    name: 'xAI Grok', url: 'https://api.x.ai/v1', keys: 'https://console.x.ai', sample: 'xai-…',
    model: 'grok-4.3', suggested: ['grok-4.3', 'grok-4.7', 'grok-4.20-0309-non-reasoning'],
    tune: id => /non-reasoning/.test(id) ? {} : { thinks: true },
  },
  cerebras: {
    name: 'Cerebras', url: 'https://api.cerebras.ai/v1', keys: 'https://cloud.cerebras.ai', sample: 'csk-…',
    model: 'gpt-oss-120b', suggested: ['gpt-oss-120b', 'qwen-3.8-27b'], budget: 'max_completion_tokens',
    note: 'No tiene plan gratis permanente. Al agregar un medio de pago da 5 dólares de prueba que vencen a los 30 días.',
    tune: id => /gpt-oss/.test(id) ? { thinks: true, ...oss } : /^qwen/.test(id) ? { reasoning_effort: 'none' } : { thinks: true },
  },
}

export const cloudIds = Object.keys(clouds)
export const isCloud = provider => Object.hasOwn(clouds, provider)
export const cloudName = provider => isCloud(provider) ? clouds[provider].name : 'La nube'

// Whether the chosen AI can be asked at all: it exists, it can be reached and
// the ones in the cloud have their key.
export const canAsk = config => !!config && !config.offline && config.provider !== 'basic' && (!isCloud(config.provider) || !!config.key)
