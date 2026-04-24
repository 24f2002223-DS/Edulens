"""
Score Computation Service
─────────────────────────
Rules:
  Per student per dimension:
    score = sum(responses) / count(questions in that dimension)

  Classification:
    3.5 – 4.0  → Strong
    2.5 – 3.5  → Moderate
    1.5 – 2.5  → Weak
    < 1.5      → Needs Attention
"""

from typing import List, Dict
from schemas.schemas import DimensionScore

DIMENSIONS = [
    "learning_style",
    "cognitive_ability",
    "engagement",
    "collaboration",
    "discipline",
]

INSIGHT_TEMPLATES = {
    "learning_style": {
        "Strong":           "Class shows strong visual/auditory/practical learning engagement.",
        "Moderate":         "Mixed learning style preferences — diversify teaching methods.",
        "Weak":             "Learning style alignment is weak; try varied teaching formats.",
        "Needs Attention":  "Critical: students are not responding to current teaching style.",
    },
    "cognitive_ability": {
        "Strong":           "Students demonstrate strong analytical and problem-solving skills.",
        "Moderate":         "Cognitive engagement is average; introduce more challenge tasks.",
        "Weak":             "Weak cognitive performance — consider remedial activities.",
        "Needs Attention":  "Critical: low cognitive ability detected across the class.",
    },
    "engagement": {
        "Strong":           "High attention and participation levels in this class.",
        "Moderate":         "Moderate engagement — interactive sessions may help.",
        "Weak":             "Low engagement detected; gamify lessons to improve attention.",
        "Needs Attention":  "Critical: very low attention span — immediate intervention needed.",
    },
    "collaboration": {
        "Strong":           "Class shows strong teamwork and leadership qualities.",
        "Moderate":         "Collaboration is average; increase group activities.",
        "Weak":             "Low collaboration tendency — encourage peer learning.",
        "Needs Attention":  "Critical: poor collaboration; consider team-building exercises.",
    },
    "discipline": {
        "Strong":           "Students are consistent and complete tasks regularly.",
        "Moderate":         "Moderate discipline; set clearer deadlines and expectations.",
        "Weak":             "Weak task completion; introduce structured accountability.",
        "Needs Attention":  "Critical: very low discipline — review classroom management.",
    },
}


def classify(score: float) -> str:
    if score >= 3.5:
        return "Strong"
    elif score >= 2.5:
        return "Moderate"
    elif score >= 1.5:
        return "Weak"
    else:
        return "Needs Attention"


def compute_student_scores(questions: list, answers: list) -> List[DimensionScore]:
    """
    questions: list of {text, dimension}
    answers:   list of {question_index, score}
    Returns list of DimensionScore per dimension.
    """
    dim_totals: Dict[str, List[int]] = {d: [] for d in DIMENSIONS}

    answer_map = {a["question_index"]: a["score"] for a in answers}

    for idx, q in enumerate(questions):
        dim = q["dimension"]
        if idx in answer_map and dim in dim_totals:
            dim_totals[dim].append(answer_map[idx])

    results = []
    for dim in DIMENSIONS:
        scores_list = dim_totals[dim]
        if not scores_list:
            continue
        avg = sum(scores_list) / len(scores_list)
        label = classify(avg)
        results.append(DimensionScore(dimension=dim, score=round(avg, 2), label=label))

    return results


def compute_class_analytics(all_student_scores: List[List[DimensionScore]]):
    """
    Aggregate per-dimension across all students.
    Returns (dimension_averages, insights).
    """
    if not all_student_scores:
        return [], []

    dim_totals: Dict[str, List[float]] = {d: [] for d in DIMENSIONS}

    for student_scores in all_student_scores:
        for ds in student_scores:
            if ds.dimension in dim_totals:
                dim_totals[ds.dimension].append(ds.score)

    dimension_averages: List[DimensionScore] = []
    insights: List[str] = []

    for dim in DIMENSIONS:
        vals = dim_totals[dim]
        if not vals:
            continue
        avg = sum(vals) / len(vals)
        label = classify(avg)
        dimension_averages.append(DimensionScore(
            dimension=dim, score=round(avg, 2), label=label
        ))
        insight = INSIGHT_TEMPLATES.get(dim, {}).get(label, "")
        if insight:
            insights.append(insight)

    return dimension_averages, insights
