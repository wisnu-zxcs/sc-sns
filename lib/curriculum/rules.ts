export type LessonNode = { id: string; moduleId: string; published: boolean };
export type Edge = { id: string; prerequisiteId: string };
export type Graph = { lessons: LessonNode[]; lessonPrerequisites: Edge[]; modulePrerequisites: Edge[] };

/**
 * For each lesson, every lesson that must be mastered first: its own prerequisites plus the
 * published lessons of the modules its module depends on. A prerequisite module with nothing
 * published is reported as `module:<id>`, which can never be mastered (fail closed).
 */
export function requirements({ lessons, lessonPrerequisites, modulePrerequisites }: Graph) {
  const result = new Map<string, Set<string>>();
  for (const lesson of lessons) {
    const needed = new Set<string>();
    for (const edge of lessonPrerequisites) if (edge.id === lesson.id) needed.add(edge.prerequisiteId);
    for (const edge of modulePrerequisites) {
      if (edge.id !== lesson.moduleId) continue;
      const inModule = lessons.filter((l) => l.moduleId === edge.prerequisiteId && l.published);
      if (inModule.length === 0) needed.add(`module:${edge.prerequisiteId}`);
      for (const l of inModule) needed.add(l.id);
    }
    result.set(lesson.id, needed);
  }
  return result;
}

/** Lesson id → what is still missing. An empty list means the lesson is open. */
export function lockState(graph: Graph, mastered: ReadonlySet<string>) {
  return new Map([...requirements(graph)].map(([id, needed]) => [id, [...needed].filter((n) => !mastered.has(n))]));
}

export function hasCycle(dependencies: Map<string, Iterable<string>>): boolean {
  const state = new Map<string, "visiting" | "done">();
  const visit = (node: string): boolean => {
    if (state.get(node) === "done") return false;
    if (state.get(node) === "visiting") return true;
    state.set(node, "visiting");
    for (const next of dependencies.get(node) ?? []) if (visit(next)) return true;
    state.set(node, "done");
    return false;
  };
  return [...dependencies.keys()].some(visit);
}

/** A cycle would leave lessons locked for ever. Drafts count too, so publish state is ignored. */
export function createsCycle(graph: Graph): boolean {
  const everything = { ...graph, lessons: graph.lessons.map((l) => ({ ...l, published: true })) };
  const modules = new Map<string, string[]>();
  for (const e of graph.modulePrerequisites) modules.set(e.id, [...(modules.get(e.id) ?? []), e.prerequisiteId]);
  return hasCycle(modules) || hasCycle(requirements(everything));
}
