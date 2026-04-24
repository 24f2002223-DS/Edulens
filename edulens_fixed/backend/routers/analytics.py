from fastapi import APIRouter, Depends
from database import scores_col, classes_col
from schemas.schemas import ClassAnalytics, DimensionScore, StudentScoreReport
from utils.auth_utils import get_current_user
from services.score_service import compute_class_analytics
from bson import ObjectId

router = APIRouter()


@router.get("/class/{class_id}", response_model=ClassAnalytics)
async def get_class_analytics(class_id: str, user=Depends(get_current_user)):
    # Get all score records for this class
    records = await scores_col.find({"class_id": class_id}).to_list(200)

    cls = await classes_col.find_one({"_id": ObjectId(class_id)})
    class_name = cls["name"] if cls else "Unknown Class"

    # Build per-student score lists
    all_student_scores = []
    for rec in records:
        student_scores = [DimensionScore(**s) for s in rec["scores"]]
        all_student_scores.append(student_scores)

    dim_avgs, insights = compute_class_analytics(all_student_scores)

    return ClassAnalytics(
        class_id=class_id,
        class_name=class_name,
        dimension_averages=dim_avgs,
        insights=insights,
    )


@router.get("/students/{class_id}", response_model=list[StudentScoreReport])
async def get_all_student_reports(class_id: str, user=Depends(get_current_user)):
    """Latest score record per student in a class."""
    records = await scores_col.find({"class_id": class_id}).to_list(200)

    # Group by student_id, keep latest
    latest: dict = {}
    for rec in records:
        sid = rec["student_id"]
        if sid not in latest or rec["computed_at"] > latest[sid]["computed_at"]:
            latest[sid] = rec

    reports = []
    for rec in latest.values():
        reports.append(StudentScoreReport(
            student_id=rec["student_id"],
            student_name=rec["student_name"],
            roll_number=rec["roll_number"],
            scores=[DimensionScore(**s) for s in rec["scores"]],
        ))
    return reports


@router.get("/student/{student_id}", response_model=StudentScoreReport)
async def get_student_report(student_id: str, user=Depends(get_current_user)):
    """Latest report for one student."""
    rec = await scores_col.find_one(
        {"student_id": student_id},
        sort=[("computed_at", -1)],
    )
    if not rec:
        return StudentScoreReport(student_id=student_id, student_name="Unknown",
                                   roll_number="-", scores=[])
    return StudentScoreReport(
        student_id=rec["student_id"],
        student_name=rec["student_name"],
        roll_number=rec["roll_number"],
        scores=[DimensionScore(**s) for s in rec["scores"]],
    )
