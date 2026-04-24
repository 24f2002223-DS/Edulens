from fastapi import APIRouter, HTTPException, Depends
from database import responses_col, surveys_col, students_col, scores_col
from schemas.schemas import SurveyResponseCreate
from utils.auth_utils import get_current_user
from services.score_service import compute_student_scores
from bson import ObjectId
from datetime import datetime

router = APIRouter()


@router.post("/submit")
async def submit_response(data: SurveyResponseCreate, user=Depends(get_current_user)):
    # Fetch survey
    survey = await surveys_col.find_one({"_id": ObjectId(data.survey_id)})
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")

    # Fetch student
    student = await students_col.find_one({"_id": ObjectId(data.student_id)})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Save raw response
    response_doc = {
        "survey_id": data.survey_id,
        "student_id": data.student_id,
        "teacher_id": user["sub"],
        "answers": [a.dict() for a in data.answers],
        "submitted_at": datetime.utcnow(),
    }
    await responses_col.insert_one(response_doc)

    # Compute scores
    dimension_scores = compute_student_scores(
        questions=survey["questions"],
        answers=[a.dict() for a in data.answers],
    )

    # Upsert computed score
    score_doc = {
        "survey_id": data.survey_id,
        "student_id": data.student_id,
        "student_name": student["name"],
        "roll_number": student["roll_number"],
        "class_id": student["class_id"],
        "scores": [s.dict() for s in dimension_scores],
        "computed_at": datetime.utcnow(),
    }
    await scores_col.update_one(
        {"survey_id": data.survey_id, "student_id": data.student_id},
        {"$set": score_doc},
        upsert=True,
    )

    return {"message": "Response submitted", "scores": [s.dict() for s in dimension_scores]}


@router.get("/student/{student_id}")
async def get_student_scores(student_id: str, user=Depends(get_current_user)):
    """All computed scores for one student (across surveys)."""
    records = await scores_col.find({"student_id": student_id}).to_list(50)
    for r in records:
        r["id"] = str(r.pop("_id"))
    return records
