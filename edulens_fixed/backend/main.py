from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, surveys, responses, analytics

app = FastAPI(title="EduLens API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(surveys.router, prefix="/surveys", tags=["Surveys"])
app.include_router(responses.router, prefix="/responses", tags=["Responses"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])

@app.get("/")
async def root():
    return {"message": "EduLens API is running"}
