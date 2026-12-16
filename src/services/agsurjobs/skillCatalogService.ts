import { getReferenceLists } from '@/composables/agsurjobs/useReferenceLists'
import type { ResolvedSkillName, SkillSuggestion } from '@/types/agsurjobs/skillCatalog'
import type { SkillCatalogEntry } from '@/types/agsurjobs/referenceList'

/** Same key as AGSURJOBS core.normalize_skill_key: trimmed, single spaces, lower case */
const skillKey = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase()

interface IndexedSkill {
  id: number
  entry: SkillCatalogEntry
  key: string
  aliases: { alias: string; key: string }[]
}

let indexed: { source: SkillCatalogEntry[]; skills: IndexedSkill[] } | null = null

async function loadIndex(): Promise<IndexedSkill[]> {
  const { skills } = await getReferenceLists()
  if (indexed?.source !== skills) {
    indexed = {
      source: skills,
      skills: skills.map((entry, i) => ({
        id: i + 1,
        entry,
        key: skillKey(entry.name),
        aliases: entry.aliases.map((alias) => ({ alias, key: skillKey(alias) })),
      })),
    }
  }
  return indexed.skills
}

/**
 * The AGSURJOBS skill list (core.skills / core.skill_aliases), loaded live with the other pick lists and searched in
 * the browser with the same ranking as core.search_skills: name starts with the query, then another wording starts
 * with it, then name contains it, then a wording contains it; ties by sort order, then name. Same API as AGSURJOBS'
 * skillCatalogService, so the copied SkillTextPicker works unchanged.
 */
export const skillCatalogService = {
  async search(query: string, limit = 8): Promise<SkillSuggestion[]> {
    const q = skillKey(query)
    if (!q) return []
    const hits: { row: SkillSuggestion; rank: number; sort: number }[] = []
    for (const skill of await loadIndex()) {
      let rank: number | null = null
      let matched: string | null = null
      if (skill.key.includes(q)) rank = skill.key.startsWith(q) ? 0 : 2
      for (const alias of skill.aliases) {
        if (!alias.key.includes(q)) continue
        const aliasRank = alias.key.startsWith(q) ? 1 : 3
        if (rank === null || aliasRank < rank) {
          rank = aliasRank
          matched = alias.alias
        }
      }
      if (rank === null) continue
      hits.push({
        row: { id: skill.id, name: skill.entry.name, category: skill.entry.category, matched_alias: matched },
        rank,
        sort: skill.entry.sort_order,
      })
    }
    hits.sort((a, b) => a.rank - b.rank || a.sort - b.sort || a.row.name.localeCompare(b.row.name))
    return hits.slice(0, limit).map((hit) => hit.row)
  },

  /** Which typed names the list knows (up to 100), in the order given */
  async resolveNames(names: string[]): Promise<ResolvedSkillName[]> {
    if (names.length === 0) return []
    const byKey = new Map<string, IndexedSkill>()
    for (const skill of await loadIndex()) {
      byKey.set(skill.key, skill)
      for (const alias of skill.aliases) if (!byKey.has(alias.key)) byKey.set(alias.key, skill)
    }
    return names.slice(0, 100).map((name) => {
      const skill = byKey.get(skillKey(name))
      return { name, skill_id: skill?.id ?? null, skill_name: skill?.entry.name ?? null }
    })
  },
}
