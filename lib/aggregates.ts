import { getFeatureLabel, type FeatureId } from "./taxonomy";
import type { DemoSession } from "./types";

export function computeKpis(sessions: DemoSession[]) {
  const demos = sessions.length;
  const featureIds = new Set(sessions.flatMap((s) => s.features));
  const frictionAlerts = sessions.reduce(
    (n, s) => n + s.frictionEvents.length,
    0,
  );
  const trials = sessions.filter((s) => s.outcome === "trial").length;
  const trialRate = demos === 0 ? 0 : trials / demos;
  return {
    demos,
    uniqueSignals: featureIds.size,
    frictionAlerts,
    trialRate,
  };
}

export function rankFeatures(sessions: DemoSession[]) {
  const map = new Map<
    FeatureId,
    { id: FeatureId; label: string; count: number; quotes: string[] }
  >();

  for (const session of sessions) {
    for (const id of session.features) {
      const row = map.get(id) ?? {
        id,
        label: getFeatureLabel(id),
        count: 0,
        quotes: [],
      };
      row.count += 1;
      map.set(id, row);
    }
    for (const quote of session.quotes) {
      const row = map.get(quote.featureId) ?? {
        id: quote.featureId,
        label: getFeatureLabel(quote.featureId),
        count: 0,
        quotes: [],
      };
      if (!row.quotes.includes(quote.text)) {
        row.quotes.push(quote.text);
      }
      map.set(quote.featureId, row);
    }
  }

  return [...map.values()].sort((a, b) => b.count - a.count);
}

export function summarizeFriction(sessions: DemoSession[]) {
  const map = new Map<
    string,
    { moment: string; kgGap: boolean; count: number }
  >();

  for (const session of sessions) {
    for (const event of session.frictionEvents) {
      const key = `${event.kgGap}::${event.moment}`;
      const row = map.get(key) ?? {
        moment: event.moment,
        kgGap: event.kgGap,
        count: 0,
      };
      row.count += 1;
      map.set(key, row);
    }
  }

  return [...map.values()].sort((a, b) => b.count - a.count);
}

export function summarizeCompetitors(sessions: DemoSession[]) {
  const map = new Map<
    string,
    { name: string; count: number; contexts: string[] }
  >();

  for (const session of sessions) {
    for (const c of session.competitors) {
      const row = map.get(c.name) ?? {
        name: c.name,
        count: 0,
        contexts: [],
      };
      row.count += 1;
      if (row.contexts.length < 3) row.contexts.push(c.context);
      map.set(c.name, row);
    }
  }

  return [...map.values()].sort((a, b) => b.count - a.count);
}

export function conversionByFeature(sessions: DemoSession[]) {
  const baseline =
    sessions.length === 0
      ? 0
      : sessions.filter((s) => s.outcome === "trial").length / sessions.length;

  const byFeature = new Map<
    FeatureId,
    { trials: number; total: number }
  >();

  for (const session of sessions) {
    const unique = [...new Set(session.features)];
    for (const id of unique) {
      const row = byFeature.get(id) ?? { trials: 0, total: 0 };
      row.total += 1;
      if (session.outcome === "trial") row.trials += 1;
      byFeature.set(id, row);
    }
  }

  return [...byFeature.entries()]
    .map(([id, { trials, total }]) => {
      const trialRate = total === 0 ? 0 : trials / total;
      const liftVsBaseline = baseline === 0 ? 0 : trialRate / baseline;
      return {
        id,
        label: getFeatureLabel(id),
        trialRate,
        liftVsBaseline,
      };
    })
    .sort((a, b) => b.liftVsBaseline - a.liftVsBaseline);
}
