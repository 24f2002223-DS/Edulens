from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict
from enum import Enum

# ─── Enums ───────────────────────────────────────────────────────────────────

class Role(str, Enum):
    teacher = "teacher"
    student = "student"

class Dimension(str, Enum):
    learning_style = "learning_style"
    cognitive_ability = "cognitive_ability"
    engagement = "engagement"
    collaboration = "collaboration"
    discipline = "discipline"

class LikertScale(int, Enum):
    poor = 1
    average = 2
    good = 3
    excellent = 4

# ─── Auth Schemas ─────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Role

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: str
    name: str

# ─── Student / Class Schemas ──────────────────────────────────────────────────

class StudentCreate(BaseModel):
    name: str
    class_id: str
    roll_number: str

class ClassCreate(BaseModel):
    name: str          # e.g. "Grade 9 - Section A"
    teacher_id: str

# ─── Survey Schemas ───────────────────────────────────────────────────────────

class Question(BaseModel):
    text: str
    dimension: Dimension

class SurveyCreate(BaseModel):
    title: str
    class_id: str
    questions: List[Question]

# ─── Response Schemas ─────────────────────────────────────────────────────────

class QuestionResponse(BaseModel):
    question_index: int    # index into survey.questions
    score: LikertScale

class SurveyResponseCreate(BaseModel):
    survey_id: str
    student_id: str
    answers: List[QuestionResponse]

# ─── Score / Analytics Schemas ────────────────────────────────────────────────

class DimensionScore(BaseModel):
    dimension: str
    score: float
    label: str             # Strong / Moderate / Weak / Needs Attention

class StudentScoreReport(BaseModel):
    student_id: str
    student_name: str
    roll_number: str
    scores: List[DimensionScore]

class ClassAnalytics(BaseModel):
    class_id: str
    class_name: str
    dimension_averages: List[DimensionScore]
    insights: List[str]
