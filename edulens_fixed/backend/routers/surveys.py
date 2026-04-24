from fastapi import APIRouter, HTTPException, Depends
from database import surveys_col, students_col, classes_col
from schemas.schemas import SurveyCreate, StudentCreate, ClassCreate
from utils.auth_utils import get_current_user
from bson import ObjectId
from datetime import datetime

router = APIRouter()

# ─── Helper ──────────────────────────────────────────────────────────────────

def str_id(doc):
    doc["id"] = str(doc.pop("_id"))
    return doc

# ─── Classes ──────────────────────────────────────────────────────────────────

@router.post("/classes")
async def create_class(data: ClassCreate, user=Depends(get_current_user)):
    doc = {"name": data.name, "teacher_id": user["sub"], "created_at": datetime.utcnow()}
    result = await classes_col.insert_one(doc)
    return {"id": str(result.inserted_id), "name": data.name}


@router.get("/classes")
async def get_classes(user=Depends(get_current_user)):
    classes = await classes_col.find({"teacher_id": user["sub"]}).to_list(100)
    return [str_id(c) for c in classes]

# ─── Students ─────────────────────────────────────────────────────────────────

@router.post("/students")
async def add_student(data: StudentCreate, user=Depends(get_current_user)):
    doc = {
        "name": data.name,
        "class_id": data.class_id,
        "roll_number": data.roll_number,
        "created_at": datetime.utcnow(),
    }
    result = await students_col.insert_one(doc)
    return {"id": str(result.inserted_id), "name": data.name}


@router.get("/students/{class_id}")
async def get_students(class_id: str, user=Depends(get_current_user)):
    students = await students_col.find({"class_id": class_id}).to_list(200)
    return [str_id(s) for s in students]

# ─── Surveys ──────────────────────────────────────────────────────────────────

@router.post("/")
async def create_survey(data: SurveyCreate, user=Depends(get_current_user)):
    doc = {
        "title": data.title,
        "class_id": data.class_id,
        "teacher_id": user["sub"],
        "questions": [q.dict() for q in data.questions],
        "created_at": datetime.utcnow(),
    }
    result = await surveys_col.insert_one(doc)
    return {"id": str(result.inserted_id), "title": data.title}


@router.get("/")
async def get_surveys(user=Depends(get_current_user)):
    surveys = await surveys_col.find({"teacher_id": user["sub"]}).to_list(100)
    return [str_id(s) for s in surveys]


@router.get("/{survey_id}")
async def get_survey(survey_id: str, user=Depends(get_current_user)):
    survey = await surveys_col.find_one({"_id": ObjectId(survey_id)})
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")
    return str_id(survey)
