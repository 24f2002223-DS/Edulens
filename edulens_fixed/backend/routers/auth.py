from fastapi import APIRouter, HTTPException, status
from database import users_col
from schemas.schemas import UserRegister, UserLogin, TokenResponse
from utils.auth_utils import hash_password, verify_password, create_token
from bson import ObjectId

router = APIRouter()


@router.post("/register", response_model=TokenResponse)
async def register(data: UserRegister):
    existing = await users_col.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = {
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password),
        "role": data.role,
    }
    result = await users_col.insert_one(user)
    user_id = str(result.inserted_id)

    token = create_token({"sub": user_id, "role": data.role, "name": data.name})
    return TokenResponse(access_token=token, role=data.role, user_id=user_id, name=data.name)


@router.post("/login", response_model=TokenResponse)
async def login(data: UserLogin):
    user = await users_col.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    user_id = str(user["_id"])
    token = create_token({"sub": user_id, "role": user["role"], "name": user["name"]})
    return TokenResponse(
        access_token=token, role=user["role"], user_id=user_id, name=user["name"]
    )
