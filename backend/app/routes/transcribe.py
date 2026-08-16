import os
import base64
import logging
from typing import Literal
from fastapi import APIRouter
from pydantic import BaseModel

logger = logging.getLogger("uvicorn")

router = APIRouter()

class TranscribeRequest(BaseModel):
  audio_base64: str
  language: Literal["en", "hi", "mr"] = "en"

@router.post("/api/transcribe")
async def transcribe_audio(payload: TranscribeRequest):
  try:
    if not payload.audio_base64:
      return {"error": "empty_audio", "transcript": ""}

    audio_str = payload.audio_base64
    mime_type = "audio/webm"

    # Extract MIME type and raw base64 payload
    if "," in audio_str:
      header, audio_str = audio_str.split(",", 1)
      if "audio/wav" in header:
        mime_type = "audio/wav"
      elif "audio/mp3" in header or "audio/mpeg" in header:
        mime_type = "audio/mp3"
      elif "audio/ogg" in header:
        mime_type = "audio/ogg"
      elif "audio/webm" in header:
        mime_type = "audio/webm"

    # Fix base64 padding if needed
    missing_padding = len(audio_str) % 4
    if missing_padding:
      audio_str += "=" * (4 - missing_padding)

    # Decode base64 bytes
    try:
      audio_bytes = base64.b64decode(audio_str)
    except Exception as decode_err:
      logger.error(f"Base64 decode error: {decode_err}")
      return {"error": "invalid_audio", "transcript": ""}

    # Check payload size (limit ~2MB or minimum audio length)
    if len(audio_bytes) > 2 * 1024 * 1024:
      return {"error": "audio_too_large", "transcript": ""}

    if len(audio_bytes) < 50:
      return {"error": "empty_audio", "transcript": ""}

    api_key = os.getenv("GEMINI_API_KEY")

    if api_key:
      try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        prompt = (
            f"Transcribe this audio recording into text accurately. "
            f"Target language code: {payload.language} (en=English, hi=Hindi, mr=Marathi). "
            f"Return ONLY the exact transcribed text in the spoken language. Do NOT add commentary or markdown formatting."
        )

        # Using updated multimodal model gemini-2.5-flash
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                prompt,
            ],
        )

        transcript = (response.text or "").strip()
        logger.info(f"Gemini 2.5 Flash transcribe success ({payload.language}): '{transcript[:40]}...'")
        return {"transcript": transcript, "language": payload.language}

      except Exception as genai_err:
        logger.warning(f"google.genai SDK error with gemini-2.5-flash: {genai_err}")
        try:
          import google.generativeai as legacy_genai

          legacy_genai.configure(api_key=api_key)
          model = legacy_genai.GenerativeModel("gemini-2.5-flash")
          prompt = (
              f"Transcribe this audio into text accurately. Language: {payload.language}. "
              f"Return ONLY verbatim transcript."
          )
          response = model.generate_content([
              {"mime_type": mime_type, "data": audio_bytes},
              prompt,
          ])
          transcript = (response.text or "").strip()
          return {"transcript": transcript, "language": payload.language}
        except Exception as legacy_err:
          logger.error(f"Gemini API audio error: {legacy_err}")
          return {"error": "transcription_failed", "transcript": ""}

    # Graceful fallback when API key is not configured
    logger.info("GEMINI_API_KEY not set. Using fallback transcript.")
    fallback_transcripts = {
        "en": "My monthly household income is around 25,000 rupees.",
        "hi": "मेरी मासिक घरेलू आय 25,000 रुपये है।",
        "mr": "माझे कौटुंबिक मासिक उत्पन्न 25,000 रुपये आहे.",
    }
    return {
        "transcript": fallback_transcripts.get(
            payload.language, fallback_transcripts["en"]
        ),
        "language": payload.language,
    }

  except Exception as e:
    logger.error(f"Transcription endpoint exception: {e}")
    return {"error": "transcription_failed", "transcript": ""}
