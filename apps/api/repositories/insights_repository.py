from repositories.base import BaseRepository

# A concept's stats are only published once this many DISTINCT learners
# have completed a session that evaluated it. Keeps small-sample
# percentages (e.g. "100% get this wrong" from 2 people) off public pages.
MIN_PUBLIC_SAMPLE = 20


class InsightsRepository(BaseRepository):
    """
    Aggregate, anonymized diagnostic statistics across all users. Never
    selects evidence_quote, session_id, or any user-identifying column —
    only concept-level counts. This is the one place in the codebase
    that intentionally reads across all users' session_concept_evidence
    rows at once; every other query in this repo is careful to keep it
    that way.

    Counting rules: only sessions with status = 'complete' count, and
    each learner counts once per concept (a user retaking a topic does
    not inflate the rate). `total_evaluations` / `misconception_count`
    keep their original key names for frontend compatibility, but are
    now distinct-learner counts.
    """

    async def get_misconception_leaderboard(
        self, conn, limit: int = 20, min_evaluations: int = MIN_PUBLIC_SAMPLE
    ) -> list[dict]:
        return await self.fetch_all(conn, """
            SELECT
              sce.concept_id,
              c.name AS concept_name,
              c.topic_id,
              t.name AS topic_name,
              COUNT(DISTINCT s.user_id) AS total_evaluations,
              COUNT(DISTINCT s.user_id)
                FILTER (WHERE sce.status = 'misconception')
                AS misconception_count,
              ROUND(
                100.0 * COUNT(DISTINCT s.user_id)
                  FILTER (WHERE sce.status = 'misconception')
                / COUNT(DISTINCT s.user_id), 1
              ) AS misconception_rate
            FROM session_concept_evidence sce
            JOIN sessions s ON s.id = sce.session_id
                           AND s.status = 'complete'
            JOIN concepts c ON c.id = sce.concept_id
            JOIN topics t ON t.id = c.topic_id
            GROUP BY sce.concept_id, c.name, c.topic_id, t.name
            HAVING COUNT(DISTINCT s.user_id) >= $2
            ORDER BY misconception_rate DESC, total_evaluations DESC
            LIMIT $1
        """, limit, min_evaluations)

    async def get_concept_misconception_stats(
        self, conn, concept_id: str, min_evaluations: int = MIN_PUBLIC_SAMPLE
    ) -> dict | None:
        """Single-concept version, for showing 'X% of people get this
        wrong' inline on a concept's own page rather than only on a
        standalone leaderboard."""
        return await self.fetch_one(conn, """
            SELECT
              sce.concept_id,
              c.name AS concept_name,
              COUNT(DISTINCT s.user_id) AS total_evaluations,
              COUNT(DISTINCT s.user_id)
                FILTER (WHERE sce.status = 'misconception')
                AS misconception_count,
              ROUND(
                100.0 * COUNT(DISTINCT s.user_id)
                  FILTER (WHERE sce.status = 'misconception')
                / COUNT(DISTINCT s.user_id), 1
              ) AS misconception_rate
            FROM session_concept_evidence sce
            JOIN sessions s ON s.id = sce.session_id
                           AND s.status = 'complete'
            JOIN concepts c ON c.id = sce.concept_id
            WHERE sce.concept_id = $1
            GROUP BY sce.concept_id, c.name
            HAVING COUNT(DISTINCT s.user_id) >= $2
        """, concept_id, min_evaluations)

    async def get_catalog_counts(self, conn) -> dict | None:
        """Public catalog totals for the landing page. No user data."""
        return await self.fetch_one(conn, """
            SELECT
              (SELECT COUNT(*) FROM topics)              AS topics,
              (SELECT COUNT(*) FROM concepts)            AS concepts,
              (SELECT COUNT(*) FROM interview_questions) AS interview_questions,
              (SELECT COUNT(DISTINCT company)
                 FROM interview_questions
                WHERE company IS NOT NULL)               AS companies
        """)


insights_repo = InsightsRepository()
