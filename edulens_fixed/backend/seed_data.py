"""
seed_data.py — Run once to populate sample data for demo/viva
Usage: python seed_data.py
"""
import asyncio
import motor.motor_asyncio
from datetime import datetime
from passlib.context import CryptContext

MONGO_URL = "mongodb+srv://edulens:edulens123@cluster0.e98ocgr.mongodb.net/?appName=Cluster0"
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client["edulens"]

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed():
    await db.users.drop()
    await db.classes.drop()
    await db.students.drop()
    await db.surveys.drop()
    await db.responses.drop()
    await db.computed_scores.drop()

    # Teacher
    teacher_result = await db.users.insert_one({
        "name": "Ms. Priya Sharma",
        "email": "teacher@edulens.com",
        "password": pwd.hash("password123"),
        "role": "teacher",
    })
    teacher_id = str(teacher_result.inserted_id)

    # Student user
    await db.users.insert_one({
        "name": "Arjun Mehta",
        "email": "student@edulens.com",
        "password": pwd.hash("password123"),
        "role": "student",
    })

    # Class
    class_result = await db.classes.insert_one({
        "name": "Grade 9 – Section A",
        "teacher_id": teacher_id,
        "created_at": datetime.utcnow(),
    })
    class_id = str(class_result.inserted_id)

    # Students
    names = [
        ("Arjun Mehta", "01"),
        ("Sneha Iyer", "02"),
        ("Rohan Das", "03"),
        ("Kavya Nair", "04"),
        ("Aman Joshi", "05"),
    ]
    student_ids = []
    for name, roll in names:
        res = await db.students.insert_one({
            "name": name, "class_id": class_id,
            "roll_number": roll, "created_at": datetime.utcnow(),
        })
        student_ids.append(str(res.inserted_id))

    # Survey
    questions = [
        {"text": "Student grasps visual diagrams quickly", "dimension": "learning_style"},
        {"text": "Student responds well to verbal instructions", "dimension": "learning_style"},
        {"text": "Student solves novel problems independently", "dimension": "cognitive_ability"},
        {"text": "Student demonstrates logical thinking", "dimension": "cognitive_ability"},
        {"text": "Student pays attention during class", "dimension": "engagement"},
        {"text": "Student actively participates in discussions", "dimension": "engagement"},
        {"text": "Student works well in group activities", "dimension": "collaboration"},
        {"text": "Student shows leadership in teams", "dimension": "collaboration"},
        {"text": "Student completes tasks on time", "dimension": "discipline"},
        {"text": "Student is consistent in performance", "dimension": "discipline"},
    ]
    survey_res = await db.surveys.insert_one({
        "title": "Term 1 Holistic Evaluation",
        "class_id": class_id,
        "teacher_id": teacher_id,
        "questions": questions,
        "created_at": datetime.utcnow(),
    })
    survey_id = str(survey_res.inserted_id)

    # Sample answers per student (vary scores to show different profiles)
    sample_answers = [
        [4,3,4,4,3,4,4,3,4,4],   # Arjun  – mostly Strong
        [3,3,2,3,2,2,3,2,3,3],   # Sneha  – Moderate
        [2,2,2,2,1,1,2,1,2,2],   # Rohan  – Weak
        [4,4,3,4,4,3,4,4,4,3],   # Kavya  – Strong
        [1,2,1,1,1,2,1,1,1,2],   # Aman   – Needs Attention
    ]

    from services.score_service import compute_student_scores

    for idx, student_id in enumerate(student_ids):
        answers = [{"question_index": i, "score": s} for i, s in enumerate(sample_answers[idx])]
        dim_scores = compute_student_scores(questions, answers)
        score_doc = {
            "survey_id": survey_id,
            "student_id": student_id,
            "student_name": names[idx][0],
            "roll_number": names[idx][1],
            "class_id": class_id,
            "scores": [s.dict() for s in dim_scores],
            "computed_at": datetime.utcnow(),
        }
        await db.computed_scores.insert_one(score_doc)

    print("✅ Seed data inserted!")
    print(f"   Teacher  → teacher@edulens.com / password123")
    print(f"   Student  → student@edulens.com / password123")
    print(f"   Class ID → {class_id}")
    print(f"   Survey ID→ {survey_id}")

asyncio.run(seed())
