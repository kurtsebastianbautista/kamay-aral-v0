// One color scheme per module, mapped by array index (order_index - 1)
export const MODULE_COLORS = [
  { bg: 'bg-brand-blue',  bar: 'bg-brand-blue',  accent: '#0038A8', light: 'bg-blue-50'    }, // 1 Alphabet
  { bg: 'bg-violet-500',  bar: 'bg-violet-500',  accent: '#8b5cf6', light: 'bg-violet-50'  }, // 2 Numbers
  { bg: 'bg-emerald-500', bar: 'bg-emerald-500', accent: '#10b981', light: 'bg-emerald-50' }, // 3 Greetings
  { bg: 'bg-pink-500',    bar: 'bg-pink-500',    accent: '#ec4899', light: 'bg-pink-50'    }, // 4 Colors/Shapes
  { bg: 'bg-amber-500',   bar: 'bg-amber-500',   accent: '#f59e0b', light: 'bg-amber-50'   }, // 5 Feelings
  { bg: 'bg-teal-500',    bar: 'bg-teal-500',    accent: '#14b8a6', light: 'bg-teal-50'    }, // 6 Family
  { bg: 'bg-red-500',     bar: 'bg-red-500',     accent: '#ef4444', light: 'bg-red-50'     }, // 7 School
  { bg: 'bg-indigo-500',  bar: 'bg-indigo-500',  accent: '#6366f1', light: 'bg-indigo-50'  }, // 8 Days/Time
  { bg: 'bg-lime-600',    bar: 'bg-lime-600',    accent: '#65a30d', light: 'bg-lime-50'    }, // 9 Food
  { bg: 'bg-cyan-500',    bar: 'bg-cyan-500',    accent: '#06b6d4', light: 'bg-cyan-50'    }, // 10 Conversations
] as const

export type ModuleColor = (typeof MODULE_COLORS)[number]

export function getModuleColor(index: number): ModuleColor {
  return MODULE_COLORS[index % MODULE_COLORS.length]
}
